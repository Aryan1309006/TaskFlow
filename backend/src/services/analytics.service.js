const Task = require("../models/task.model");
const User = require("../models/user.model");
const { Project } = require("../models/project.model");
const {
  createError,
  requireObjectId,
  requireWorkspaceAccess,
  requireProjectAccess,
  requireProjectEditor,
} = require("./resourceAccess.service");

const TASK_STATUSES = ["todo", "in-progress", "in-review", "done"];
const TASK_PRIORITIES = ["low", "medium", "high", "urgent"];

const resolveScope = async (userId, query) => {
  if (!query.workspaceId && !query.projectId) {
    throw createError(400, "Provide a workspaceId or projectId");
  }

  if (query.projectId) {
    const { project } = await requireProjectAccess(query.projectId, userId);
    if (query.workspaceId) {
      requireObjectId(query.workspaceId, "workspace ID");
      if (project.workspace.toString() !== query.workspaceId.toLowerCase()) {
        throw createError(400, "Project does not belong to this workspace");
      }
    }
    return {
      project,
      workspaceId: project.workspace,
      projectFilter: { _id: project._id },
      taskFilter: { project: project._id },
    };
  }

  const { workspace } = await requireWorkspaceAccess(query.workspaceId, userId);
  return {
    project: null,
    workspaceId: workspace._id,
    projectFilter: { workspace: workspace._id },
    taskFilter: { workspace: workspace._id },
  };
};

const getAnalyticsOverview = async (userId, query) => {
  const scope = await resolveScope(userId, query);
  const now = new Date();
  const [projects, tasks, completedTasks, overdueTasks] = await Promise.all([
    Project.countDocuments(scope.projectFilter),
    Task.countDocuments(scope.taskFilter),
    Task.countDocuments({ ...scope.taskFilter, status: "done" }),
    Task.countDocuments({
      ...scope.taskFilter,
      status: { $ne: "done" },
      dueDate: { $ne: null, $lt: now },
    }),
  ]);
  return { projects, tasks, completedTasks, overdueTasks };
};

const getTaskCounts = async (userId, query, field, values) => {
  const { taskFilter } = await resolveScope(userId, query);
  const counts = await Task.aggregate([
    { $match: taskFilter },
    { $group: { _id: `$${field}`, count: { $sum: 1 } } },
  ]);
  const countByValue = new Map(counts.map(({ _id, count }) => [_id, count]));
  return values.map((value) => ({
    [field]: value,
    count: countByValue.get(value) ?? 0,
  }));
};

const getTasksByStatus = (userId, query) =>
  getTaskCounts(userId, query, "status", TASK_STATUSES);

const getTasksByPriority = (userId, query) =>
  getTaskCounts(userId, query, "priority", TASK_PRIORITIES);

const getCompletionTrend = async (userId, query) => {
  const { taskFilter } = await resolveScope(userId, query);
  const interval = query.interval ?? "day";
  if (!["day", "week"].includes(interval)) {
    throw createError(400, "Interval must be day or week");
  }
  const days = query.days === undefined ? 30 : Number(query.days);
  if (!Number.isInteger(days) || days < 1 || days > 365) {
    throw createError(400, "Days must be an integer between 1 and 365");
  }

  const to = new Date();
  const from = new Date(to);
  from.setUTCHours(0, 0, 0, 0);
  from.setUTCDate(from.getUTCDate() - days + 1);
  const trend = await Task.aggregate([
    {
      $match: {
        ...taskFilter,
        status: "done",
      },
    },
    {
      $addFields: {
        completionDate: { $ifNull: ["$completedAt", "$updatedAt"] },
      },
    },
    { $match: { completionDate: { $gte: from, $lte: to } } },
    {
      $group: {
        _id: {
          $dateTrunc: {
            date: "$completionDate",
            unit: interval,
            timezone: "UTC",
          },
        },
        completed: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, date: "$_id", completed: 1 } },
  ]);
  return { interval, from, to, trend };
};

const getTeamWorkload = async (userId, query) => {
  const scope = await resolveScope(userId, query);
  if (scope.project) {
    await requireProjectEditor(scope.project._id, userId);
  } else {
    await requireWorkspaceAccess(scope.workspaceId, userId, { manager: true });
  }

  const workload = await Task.aggregate([
    { $match: scope.taskFilter },
    {
      $group: {
        _id: "$assignee",
        totalTasks: { $sum: 1 },
        completedTasks: {
          $sum: { $cond: [{ $eq: ["$status", "done"] }, 1, 0] },
        },
      },
    },
    { $sort: { totalTasks: -1, _id: 1 } },
  ]);
  const userIds = workload.map(({ _id }) => _id).filter((id) => id !== null);
  const users = await User.find({ _id: { $in: userIds } })
    .select("name email avatar")
    .lean();
  const usersById = new Map(users.map((user) => [user._id.toString(), user]));

  return workload.map(({ _id, totalTasks, completedTasks }) => ({
    assignee: _id ? (usersById.get(_id.toString()) ?? null) : null,
    totalTasks,
    completedTasks,
  }));
};

module.exports = {
  getAnalyticsOverview,
  getTasksByStatus,
  getTasksByPriority,
  getCompletionTrend,
  getTeamWorkload,
};
