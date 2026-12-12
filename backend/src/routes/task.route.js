const express = require("express");
const verifyJWT = require("../middleware/auth.middelwere");
const {
  createTask,
  listProjectTasks,
  getTask,
  updateTask,
  deleteTask,
  moveTask,
  updateTaskAssignee,
  listMyTasks,
} = require("../controllers/task.controller");
const {
  listTaskComments,
  createTaskComment,
  updateComment,
  deleteComment,
} = require("../controllers/comment.controller");

const router = express.Router();

router.post("/projects/:projectId/tasks", verifyJWT, createTask);
router.get("/projects/:projectId/tasks", verifyJWT, listProjectTasks);

router.get("/tasks/:taskId/comments", verifyJWT, listTaskComments);
router.post("/tasks/:taskId/comments", verifyJWT, createTaskComment);
router.patch("/comments/:commentId", verifyJWT, updateComment);
router.delete("/comments/:commentId", verifyJWT, deleteComment);

router.get("/tasks/mine", verifyJWT, listMyTasks);
router.get("/tasks/:taskId", verifyJWT, getTask);
router.patch("/tasks/:taskId", verifyJWT, updateTask);
router.delete("/tasks/:taskId", verifyJWT, deleteTask);
router.patch("/tasks/:taskId/move", verifyJWT, moveTask);
router.patch("/tasks/:taskId/assignee", verifyJWT, updateTaskAssignee);

module.exports = router;
