const mongoose = require("mongoose");
const Task = require("../models/task.model");
const { Project, ProjectMember } = require("../models/project.model");
const { Workplace, WorkplaceMember } = require("../models/workplace.model");

const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const requireObjectId = (id, label) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createError(400, `A valid ${label} is required`);
  }
};

const requireWorkspaceAccess = async (
  workspaceId,
  userId,
  { manager = false } = {}
) => {
  requireObjectId(workspaceId, "workspace ID");
  requireObjectId(userId, "user ID");
  const workspace = await Workplace.findById(workspaceId);
  if (!workspace) {
    throw createError(404, "Workspace not found");
  }

  const membership = await WorkplaceMember.findOne({
    workspace: workspaceId,
    user: userId,
  });
  const isOwner = workspace.owner.toString() === userId.toString();
  if (!isOwner && !membership) {
    throw createError(403, "You are not a member of this workspace");
  }
  if (manager && !isOwner && !["admin", "manager"].includes(membership.role)) {
    throw createError(403, "You do not have permission for this action");
  }

  return { workspace, membership, isOwner };
};

const requireProjectContext = async (projectId, userId) => {
  requireObjectId(projectId, "project ID");
  requireObjectId(userId, "user ID");
  const project = await Project.findById(projectId);
  if (!project) {
    throw createError(404, "Project not found");
  }

  const [projectMembership, workspaceMembership] = await Promise.all([
    ProjectMember.findOne({ project: projectId, user: userId }),
    WorkplaceMember.findOne({ workspace: project.workspace, user: userId }),
  ]);
  const isOwner = project.owner.toString() === userId.toString();

  return { project, projectMembership, workspaceMembership, isOwner };
};

const requireProjectMember = async (projectId, userId) => {
  const context = await requireProjectContext(projectId, userId);
  if (!context.isOwner && !context.projectMembership) {
    throw createError(403, "You are not a member of this project");
  }
  return context;
};

const requireProjectAccess = async (projectId, userId) => {
  const context = await requireProjectContext(projectId, userId);
  if (
    !context.isOwner &&
    !context.projectMembership &&
    !context.workspaceMembership
  ) {
    throw createError(403, "You do not have access to this project");
  }
  return context;
};

const requireProjectEditor = async (projectId, userId) => {
  const context = await requireProjectContext(projectId, userId);
  const isWorkspaceAdmin = context.workspaceMembership?.role === "admin";
  const isWorkspaceManager = context.workspaceMembership?.role === "manager";
  const isProjectManager = context.projectMembership?.role === "manager";
  if (
    !context.isOwner &&
    !isWorkspaceAdmin &&
    !isWorkspaceManager &&
    !isProjectManager
  ) {
    throw createError(403, "You do not have permission for this action");
  }
  return context;
};

const requireTaskProjectContext = async (
  taskId,
  userId,
  permission = "member"
) => {
  requireObjectId(taskId, "task ID");
  requireObjectId(userId, "user ID");
  const taskReference = await Task.findById(taskId).select("project").lean();
  if (!taskReference) {
    throw createError(404, "Task not found");
  }

  const projectId = taskReference.project;
  const context =
    permission === "editor"
      ? await requireProjectEditor(projectId, userId)
      : permission === "access"
        ? await requireProjectAccess(projectId, userId)
        : await requireProjectMember(projectId, userId);

  return { ...context, projectId };
};

module.exports = {
  createError,
  requireObjectId,
  requireWorkspaceAccess,
  requireProjectMember,
  requireProjectAccess,
  requireProjectEditor,
  requireTaskProjectContext,
};
