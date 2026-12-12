const ApiResponse = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const {
  listTaskComments: listTaskCommentsService,
  createTaskComment: createTaskCommentService,
  updateComment: updateCommentService,
  deleteComment: deleteCommentService,
} = require("../services/comment.service");

const listTaskComments = asyncHandler(async (req, res) => {
  const result = await listTaskCommentsService(
    req.params.taskId,
    req.user._id,
    req.query
  );
  res.status(200).json(new ApiResponse(200, result, "Comments listed"));
});

const createTaskComment = asyncHandler(async (req, res) => {
  const comment = await createTaskCommentService(
    req.params.taskId,
    req.user._id,
    req.body
  );
  res.status(201).json(new ApiResponse(201, comment, "Comment created"));
});

const updateComment = asyncHandler(async (req, res) => {
  const comment = await updateCommentService(
    req.params.commentId,
    req.user._id,
    req.body
  );
  res.status(200).json(new ApiResponse(200, comment, "Comment updated"));
});

const deleteComment = asyncHandler(async (req, res) => {
  const comment = await deleteCommentService(
    req.params.commentId,
    req.user._id
  );
  res.status(200).json(new ApiResponse(200, comment, "Comment deleted"));
});

module.exports = {
  listTaskComments,
  createTaskComment,
  updateComment,
  deleteComment,
};
