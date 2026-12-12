const { Comment } = require("../models/comment.model");
const {
  createError,
  requireObjectId,
  requireProjectEditor,
  requireTaskProjectContext,
} = require("./resourceAccess.service");
const { recordActivity } = require("./activity.service");

const parsePagination = (query) => {
  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? 20 : Number(query.limit);
  if (!Number.isInteger(page) || page < 1 || page > 100000) {
    throw createError(400, "Page must be an integer between 1 and 100000");
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw createError(400, "Limit must be an integer between 1 and 100");
  }
  return { page, limit };
};

const validateCommentBody = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw createError(400, "A comment object is required");
  }
  const unknownFields = Object.keys(body).filter(
    (field) => !["content", "body"].includes(field)
  );
  if (unknownFields.length > 0) {
    throw createError(400, `Unsupported comment field: ${unknownFields[0]}`);
  }
  if (
    Object.prototype.hasOwnProperty.call(body, "content") &&
    Object.prototype.hasOwnProperty.call(body, "body")
  ) {
    throw createError(400, "Provide comment content only once");
  }
  const content = body.content ?? body.body;
  if (typeof content !== "string" || !content.trim()) {
    throw createError(400, "Comment content is required");
  }
  const normalizedContent = content.trim();
  if (normalizedContent.length > 3000) {
    throw createError(400, "Comment content must be 3000 characters or fewer");
  }
  return normalizedContent;
};

const listTaskComments = async (taskId, userId, query) => {
  await requireTaskProjectContext(taskId, userId, "member");
  const { page, limit } = parsePagination(query);
  const filter = { task: taskId };
  const [total, comments] = await Promise.all([
    Comment.countDocuments(filter),
    Comment.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("author", "name email avatar"),
  ]);
  return {
    comments,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

const createTaskComment = async (taskId, userId, commentData) => {
  const { project } = await requireTaskProjectContext(taskId, userId, "member");
  const content = validateCommentBody(commentData);
  const comment = await Comment.create({
    task: taskId,
    author: userId,
    content,
  });
  await recordActivity({
    workspace: project.workspace,
    project: project._id,
    task: taskId,
    actor: userId,
    action: "comment.created",
    metadata: { commentId: comment._id },
  });
  await comment.populate("author", "name email avatar");
  return comment;
};

const getCommentContext = async (
  commentId,
  userId,
  { editor = false } = {}
) => {
  requireObjectId(commentId, "comment ID");
  requireObjectId(userId, "user ID");
  const reference = await Comment.findById(commentId)
    .select("task author")
    .lean();
  if (!reference) {
    throw createError(404, "Comment not found");
  }

  const taskContext = await requireTaskProjectContext(
    reference.task,
    userId,
    editor ? "access" : "member"
  );
  const isAuthor = reference.author.toString() === userId.toString();
  if (editor) {
    if (isAuthor) {
      await requireTaskProjectContext(reference.task, userId, "member");
    } else {
      await requireProjectEditor(taskContext.projectId, userId);
    }
  }

  const comment = await Comment.findOne({
    _id: commentId,
    task: reference.task,
  }).populate("author", "name email avatar");
  if (!comment) {
    throw createError(404, "Comment not found");
  }
  return { comment, isAuthor, project: taskContext.project };
};

const updateComment = async (commentId, userId, commentData) => {
  const { comment, project } = await getCommentContext(commentId, userId, {
    editor: true,
  });
  comment.content = validateCommentBody(commentData);
  await comment.save();
  await recordActivity({
    workspace: project.workspace,
    project: project._id,
    task: comment.task,
    actor: userId,
    action: "comment.updated",
    metadata: { commentId: comment._id },
  });
  return comment;
};

const deleteComment = async (commentId, userId) => {
  const { comment, project } = await getCommentContext(commentId, userId, {
    editor: true,
  });
  await Comment.deleteOne({ _id: comment._id, task: comment.task });
  await recordActivity({
    workspace: project.workspace,
    project: project._id,
    task: comment.task,
    actor: userId,
    action: "comment.deleted",
    metadata: { commentId: comment._id },
  });
  return comment;
};

module.exports = {
  listTaskComments,
  createTaskComment,
  updateComment,
  deleteComment,
};
