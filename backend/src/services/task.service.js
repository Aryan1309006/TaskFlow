const Task = require("../models/task.model");
const User = require("../models/user.model");
const { Project, ProjectMember } = require("../models/project.model");
const { WorkplaceMember } = require("../models/workplace.model");
const {
  createError,
  requireObjectId,
  requireProjectMember,
  requireTaskProjectContext,
} = require("./resourceAccess.service");
const { recordActivity } = require("./activity.service");

const TASK_STATUSES = ["todo", "in-progress", "in-review", "done"];
const TASK_PRIORITIES = ["low", "medium", "high", "urgent"];
const LIST_SORT_FIELDS = [
  "createdAt",
  "updatedAt",
  "dueDate",
  "priority",
  "status",
  "position",
  "title",
];
const CREATE_FIELDS = [
  "title",
  "description",
  "status",
  "priority",
  "assignee",
  "dueDate",
  "labels",
  "position",
];
const UPDATE_FIELDS = [
  "title",
  "description",
  "priority",
  "assignee",
  "dueDate",
  "labels",
];

const requireAssigneeMembership = async (project, assigneeId) => {
  if (assigneeId === null) {
    return null;
  }

  requireObjectId(assigneeId, "assignee ID");

  const [user, projectMembership, workspaceMembership] = await Promise.all([
    User.exists({ _id: assigneeId }),
    ProjectMember.exists({ project: project._id, user: assigneeId }),
    WorkplaceMember.exists({
      workspace: project.workspace,
      user: assigneeId,
    }),
  ]);

  const isOwner = project.owner.toString() === assigneeId.toString();
  if (!user || (!isOwner && !projectMembership && !workspaceMembership)) {
    throw createError(
      400,
      "Assignee must be a member of the project or its workspace"
    );
  }
  return assigneeId;
};

const assertObjectBody = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw createError(400, "A task object is required");
  }
};

const validateDate = (value) => {
  if (value === null) {
    return null;
  }
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw createError(400, "Due date must use YYYY-MM-DD format or be null");
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw createError(400, "A valid due date is required");
  }
  return date;
};

const validateTaskData = (
  body,
  { partial = false, allowedFields = CREATE_FIELDS, requiredFields = [] } = {}
) => {
  assertObjectBody(body);
  const unknownFields = Object.keys(body).filter(
    (field) => !allowedFields.includes(field)
  );
  if (unknownFields.length > 0) {
    throw createError(400, `Unsupported task field: ${unknownFields[0]}`);
  }
  if (partial && Object.keys(body).length === 0) {
    throw createError(400, "Provide a task field to update");
  }
  for (const field of requiredFields) {
    if (!Object.prototype.hasOwnProperty.call(body, field)) {
      throw createError(400, `${field} is required`);
    }
  }

  const updates = {};
  if (!partial || Object.prototype.hasOwnProperty.call(body, "title")) {
    if (typeof body.title !== "string" || !body.title.trim()) {
      throw createError(400, "Task title is required");
    }
    updates.title = body.title.trim();
    if (updates.title.length > 160) {
      throw createError(400, "Task title must be 160 characters or fewer");
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, "description")) {
    if (typeof body.description !== "string") {
      throw createError(400, "Task description must be a string");
    }
    updates.description = body.description.trim();
    if (updates.description.length > 5000) {
      throw createError(
        400,
        "Task description must be 5000 characters or fewer"
      );
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, "status")) {
    if (!TASK_STATUSES.includes(body.status)) {
      throw createError(400, "A valid task status is required");
    }
    updates.status = body.status;
  }

  if (Object.prototype.hasOwnProperty.call(body, "priority")) {
    if (!TASK_PRIORITIES.includes(body.priority)) {
      throw createError(400, "A valid task priority is required");
    }
    updates.priority = body.priority;
  }

  if (Object.prototype.hasOwnProperty.call(body, "assignee")) {
    if (body.assignee !== null && typeof body.assignee !== "string") {
      throw createError(400, "Assignee must be a user ID or null");
    }
    if (body.assignee !== null) {
      requireObjectId(body.assignee, "assignee ID");
    }
    updates.assignee = body.assignee;
  }

  if (Object.prototype.hasOwnProperty.call(body, "dueDate")) {
    updates.dueDate = validateDate(body.dueDate);
  }

  if (Object.prototype.hasOwnProperty.call(body, "labels")) {
    if (
      !Array.isArray(body.labels) ||
      body.labels.length > 20 ||
      body.labels.some(
        (label) =>
          typeof label !== "string" || !label.trim() || label.trim().length > 40
      )
    ) {
      throw createError(
        400,
        "Labels must be an array of up to 20 non-empty strings (40 characters max)"
      );
    }
    updates.labels = [...new Set(body.labels.map((label) => label.trim()))];
  }

  if (Object.prototype.hasOwnProperty.call(body, "position")) {
    if (!Number.isInteger(body.position) || body.position < 0) {
      throw createError(400, "Position must be a non-negative integer");
    }
    updates.position = body.position;
  }

  return updates;
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseListQuery = (query, { includeAssignee = true } = {}) => {
  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? 20 : Number(query.limit);
  if (!Number.isInteger(page) || page < 1 || page > 100000) {
    throw createError(400, "Page must be an integer between 1 and 100000");
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw createError(400, "Limit must be an integer between 1 and 100");
  }

  const filter = {};
  if (query.status !== undefined) {
    if (!TASK_STATUSES.includes(query.status)) {
      throw createError(400, "A valid task status filter is required");
    }
    filter.status = query.status;
  }
  if (query.priority !== undefined) {
    if (!TASK_PRIORITIES.includes(query.priority)) {
      throw createError(400, "A valid task priority filter is required");
    }
    filter.priority = query.priority;
  }
  if (includeAssignee && query.assignee !== undefined) {
    if (query.assignee === "unassigned") {
      filter.assignee = null;
    } else {
      requireObjectId(query.assignee, "assignee ID");
      filter.assignee = query.assignee;
    }
  }
  if (query.search !== undefined) {
    if (typeof query.search !== "string" || query.search.length > 100) {
      throw createError(400, "Search must be 100 characters or fewer");
    }
    if (query.search.trim()) {
      const search = new RegExp(escapeRegex(query.search.trim()), "i");
      filter.$or = [{ title: search }, { description: search }];
    }
  }

  const sortBy = query.sortBy ?? "createdAt";
  const order = query.order ?? "desc";
  if (!LIST_SORT_FIELDS.includes(sortBy)) {
    throw createError(400, "A valid sortBy field is required");
  }
  if (!["asc", "desc"].includes(order)) {
    throw createError(400, "Order must be asc or desc");
  }

  return {
    filter,
    page,
    limit,
    sort: { [sortBy]: order === "asc" ? 1 : -1, _id: 1 },
  };
};

const listTaskPage = async (
  filter,
  options,
  { populateProject = false } = {}
) => {
  const total = await Task.countDocuments(filter);
  let taskQuery = Task.find(filter)
    .sort(options.sort)
    .skip((options.page - 1) * options.limit)
    .limit(options.limit)
    .populate("assignee", "name email avatar")
    .populate("reporter", "name email avatar");
  if (populateProject) {
    taskQuery = taskQuery.populate("project", "name status");
  }

  const tasks = await taskQuery;
  return {
    tasks,
    pagination: {
      page: options.page,
      limit: options.limit,
      total,
      totalPages: Math.ceil(total / options.limit),
    },
  };
};

const createTask = async (projectId, userId, taskData) => {
  const { project } = await requireProjectMember(projectId, userId);
  const fields = validateTaskData(taskData);
  if (fields.assignee !== undefined) {
    fields.assignee = await requireAssigneeMembership(project, fields.assignee);
  }

  if (fields.position === undefined) {
    const status = fields.status ?? "todo";
    const lastTask = await Task.findOne({ project: project._id, status })
      .sort({ position: -1 })
      .select("position")
      .lean();
    fields.position = lastTask ? lastTask.position + 1 : 0;
  }

  const task = await Task.create({
    ...fields,
    workspace: project.workspace,
    project: project._id,
    reporter: userId,
    completedAt: fields.status === "done" ? new Date() : null,
  });
  await recordActivity({
    workspace: project.workspace,
    project: project._id,
    task: task._id,
    actor: userId,
    action: "task.created",
    metadata: { title: task.title },
  });
  await task.populate([
    { path: "assignee", select: "name email avatar" },
    { path: "reporter", select: "name email avatar" },
  ]);
  return task;
};

const listProjectTasks = async (projectId, userId, query) => {
  await requireProjectMember(projectId, userId);
  const options = parseListQuery(query);
  return listTaskPage({ ...options.filter, project: projectId }, options);
};

const getTaskReference = async (taskId, userId, permission = "member") => {
  const context = await requireTaskProjectContext(taskId, userId, permission);
  const task = await Task.findOne({
    _id: taskId,
    project: context.projectId,
  })
    .populate("assignee", "name email avatar")
    .populate("reporter", "name email avatar");
  if (!task) {
    throw createError(404, "Task not found");
  }

  return { task, project: context.project };
};

const getTask = async (taskId, userId) => {
  const { task } = await getTaskReference(taskId, userId);
  return task;
};

const updateTask = async (taskId, userId, taskData) => {
  const { task, project } = await getTaskReference(taskId, userId, "editor");
  const updates = validateTaskData(taskData, {
    partial: true,
    allowedFields: UPDATE_FIELDS,
  });
  if (Object.prototype.hasOwnProperty.call(updates, "assignee")) {
    updates.assignee = await requireAssigneeMembership(
      project,
      updates.assignee
    );
  }
  task.set(updates);
  await task.save();
  await recordActivity({
    workspace: project.workspace,
    project: project._id,
    task: task._id,
    actor: userId,
    action: "task.updated",
    metadata: { fields: Object.keys(updates) },
  });
  await task.populate([
    { path: "assignee", select: "name email avatar" },
    { path: "reporter", select: "name email avatar" },
  ]);
  return task;
};

const deleteTask = async (taskId, userId) => {
  const { task, project } = await getTaskReference(taskId, userId, "editor");
  await Task.deleteOne({ _id: task._id, project: task.project });
  await recordActivity({
    workspace: project.workspace,
    project: project._id,
    actor: userId,
    action: "task.deleted",
    metadata: { taskId: task._id, title: task.title },
  });
  return task;
};

const moveTask = async (taskId, userId, moveData) => {
  const { task, project } = await getTaskReference(taskId, userId, "editor");
  const previousStatus = task.status;
  const updates = validateTaskData(moveData, {
    partial: true,
    allowedFields: ["status", "position"],
    requiredFields: ["status", "position"],
  });

  const destinationTasks = await Task.find({
    project: project._id,
    status: updates.status,
    _id: { $ne: task._id },
  })
    .sort({ position: 1, _id: 1 })
    .select("_id")
    .lean();
  const position = Math.min(updates.position, destinationTasks.length);
  destinationTasks.splice(position, 0, { _id: task._id });

  const sourceTasks =
    previousStatus === updates.status
      ? []
      : await Task.find({
          project: project._id,
          status: previousStatus,
          _id: { $ne: task._id },
        })
          .sort({ position: 1, _id: 1 })
          .select("_id")
          .lean();

  const completedAt =
    previousStatus !== "done" && updates.status === "done"
      ? new Date()
      : previousStatus === "done" && updates.status !== "done"
        ? null
        : task.completedAt;
  const taskIdString = task._id.toString();
  const operations = destinationTasks.map((destinationTask, index) => {
    const isMovedTask = destinationTask._id.toString() === taskIdString;
    return {
      updateOne: {
        filter: { _id: destinationTask._id, project: project._id },
        update: {
          $set: {
            status: updates.status,
            position: index,
            ...(isMovedTask ? { completedAt } : {}),
          },
        },
      },
    };
  });
  sourceTasks.forEach((sourceTask, index) => {
    operations.push({
      updateOne: {
        filter: { _id: sourceTask._id, project: project._id },
        update: { $set: { position: index } },
      },
    });
  });

  await Task.bulkWrite(operations);
  task.status = updates.status;
  task.position = position;
  task.completedAt = completedAt;
  await recordActivity({
    workspace: project.workspace,
    project: project._id,
    task: task._id,
    actor: userId,
    action: "task.moved",
    metadata: {
      fromStatus: previousStatus,
      toStatus: task.status,
      position: task.position,
    },
  });
  return task;
};

const updateTaskAssignee = async (taskId, userId, assigneeData) => {
  const { task, project } = await getTaskReference(taskId, userId, "editor");
  const updates = validateTaskData(assigneeData, {
    partial: true,
    allowedFields: ["assignee"],
    requiredFields: ["assignee"],
  });
  task.assignee = await requireAssigneeMembership(project, updates.assignee);
  await task.save();
  await recordActivity({
    workspace: project.workspace,
    project: project._id,
    task: task._id,
    actor: userId,
    action: "task.assignee_updated",
    metadata: { assignee: task.assignee },
  });
  await task.populate("assignee", "name email avatar");
  return task;
};

const listMyTasks = async (userId, query) => {
  requireObjectId(userId, "user ID");
  const options = parseListQuery(query, { includeAssignee: false });
  const [workspaceIds, projectMembershipIds] = await Promise.all([
    WorkplaceMember.distinct("workspace", { user: userId }),
    ProjectMember.distinct("project", { user: userId }),
  ]);
  const accessibleProjects = await Project.find({
    $or: [
      { owner: userId },
      { workspace: { $in: workspaceIds } },
      { _id: { $in: projectMembershipIds } },
    ],
  })
    .select("_id")
    .lean();
  const projectIds = accessibleProjects.map(({ _id }) => _id);
  if (projectIds.length === 0) {
    return {
      tasks: [],
      pagination: {
        page: options.page,
        limit: options.limit,
        total: 0,
        totalPages: 0,
      },
    };
  }

  const taskFilter = {
    ...options.filter,
    project: { $in: projectIds },
  };
  const searchFilter = taskFilter.$or;
  delete taskFilter.$or;
  taskFilter.$and = [
    ...(searchFilter ? [{ $or: searchFilter }] : []),
    { $or: [{ assignee: userId }, { reporter: userId }] },
  ];

  return listTaskPage(taskFilter, options, { populateProject: true });
};

module.exports = {
  createTask,
  listProjectTasks,
  getTask,
  updateTask,
  deleteTask,
  moveTask,
  updateTaskAssignee,
  listMyTasks,
};
