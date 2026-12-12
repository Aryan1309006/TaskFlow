const ApiResponse = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const {
  createTask: createTaskService,
  listProjectTasks: listProjectTasksService,
  getTask: getTaskService,
  updateTask: updateTaskService,
  deleteTask: deleteTaskService,
  moveTask: moveTaskService,
  updateTaskAssignee: updateTaskAssigneeService,
  listMyTasks: listMyTasksService,
} = require("../services/task.service");

const createTask = asyncHandler(async (req, res) => {
  const task = await createTaskService(
    req.params.projectId,
    req.user._id,
    req.body
  );
  res.status(201).json(new ApiResponse(201, task, "Task created"));
});

const listProjectTasks = asyncHandler(async (req, res) => {
  const result = await listProjectTasksService(
    req.params.projectId,
    req.user._id,
    req.query
  );
  res.status(200).json(new ApiResponse(200, result, "Tasks listed"));
});

const getTask = asyncHandler(async (req, res) => {
  const task = await getTaskService(req.params.taskId, req.user._id);
  res.status(200).json(new ApiResponse(200, task, "Task retrieved"));
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await updateTaskService(
    req.params.taskId,
    req.user._id,
    req.body
  );
  res.status(200).json(new ApiResponse(200, task, "Task updated"));
});

const deleteTask = asyncHandler(async (req, res) => {
  const task = await deleteTaskService(req.params.taskId, req.user._id);
  res.status(200).json(new ApiResponse(200, task, "Task deleted"));
});

const moveTask = asyncHandler(async (req, res) => {
  const task = await moveTaskService(req.params.taskId, req.user._id, req.body);
  res.status(200).json(new ApiResponse(200, task, "Task moved"));
});

const updateTaskAssignee = asyncHandler(async (req, res) => {
  const task = await updateTaskAssigneeService(
    req.params.taskId,
    req.user._id,
    req.body
  );
  res.status(200).json(new ApiResponse(200, task, "Task assignee updated"));
});

const listMyTasks = asyncHandler(async (req, res) => {
  const result = await listMyTasksService(req.user._id, req.query);
  res.status(200).json(new ApiResponse(200, result, "Assigned tasks listed"));
});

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
