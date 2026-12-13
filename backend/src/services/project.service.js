const mongoose = require("mongoose");
const { Project, ProjectMember } = require("../models/project.model");
const { Workplace, WorkplaceMember } = require("../models/workplace.model");

const PROJECT_STATUSES = [
  "planning",
  "active",
  "on-hold",
  "completed",
  "archived",
];
const PROJECT_MEMBER_ROLES = ["manager", "member"];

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

const requireWorkspaceMember = async (workspaceId, userId) => {
  const workspace = await Workplace.findById(workspaceId);
  if (!workspace) {
    throw createError(404, "Workspace not found");
  }

  const membership = await WorkplaceMember.findOne({
    workspace: workspaceId,
    user: userId,
  });
  if (!membership) {
    throw createError(403, "You are not a member of this workspace");
  }
  return membership;
};

const requireProject = async (projectId, userId) => {
  requireObjectId(projectId, "project ID");
  requireObjectId(userId, "user ID");

  const project = await Project.findById(projectId);
  if (!project) {
    throw createError(404, "Project not found");
  }

  const [workspaceMembership, projectMembership] = await Promise.all([
    WorkplaceMember.findOne({
      workspace: project.workspace,
      user: userId,
    }),
    ProjectMember.findOne({ project: projectId, user: userId }),
  ]);

  const isOwner = project.owner.toString() === userId.toString();
  return { project, workspaceMembership, projectMembership, isOwner };
};

const requireProjectAccess = async (projectId, userId) => {
  const context = await requireProject(projectId, userId);
  if (
    !context.isOwner &&
    !context.workspaceMembership &&
    !context.projectMembership
  ) {
    throw createError(403, "You do not have access to this project");
  }
  return context;
};

const requireProjectMembership = async (projectId, userId) => {
  const context = await requireProject(projectId, userId);
  if (!context.isOwner && !context.projectMembership) {
    throw createError(403, "You are not a member of this project");
  }
  return context;
};

const requireProjectManager = async (projectId, userId) => {
  const context = await requireProject(projectId, userId);
  const isWorkspaceAdmin = context.workspaceMembership?.role === "admin";
  const isProjectManager = context.projectMembership?.role === "manager";
  if (!context.isOwner && !isWorkspaceAdmin && !isProjectManager) {
    throw createError(403, "You do not have permission for this action");
  }
  return context;
};

const requireProjectOwnerOrWorkspaceAdmin = async (projectId, userId) => {
  const context = await requireProject(projectId, userId);
  if (!context.isOwner && context.workspaceMembership?.role !== "admin") {
    throw createError(
      403,
      "Only the project owner or a workspace admin can do this"
    );
  }
  return context;
};

const validateProjectData = (projectData, partial = false) => {
  if (
    !projectData ||
    typeof projectData !== "object" ||
    Array.isArray(projectData)
  ) {
    throw createError(400, "A project object is required");
  }

  const allowedFields = new Set(["name", "description", "status", "dueDate"]);
  const unknownFields = Object.keys(projectData).filter(
    (field) => !allowedFields.has(field)
  );
  if (unknownFields.length > 0) {
    throw createError(400, `Unsupported project field: ${unknownFields[0]}`);
  }
  if (partial && Object.keys(projectData).length === 0) {
    throw createError(400, "Provide a project field to update");
  }

  const updates = {};
  if (!partial || Object.prototype.hasOwnProperty.call(projectData, "name")) {
    if (typeof projectData.name !== "string" || !projectData.name.trim()) {
      throw createError(400, "Project name is required");
    }
    updates.name = projectData.name.trim();
    if (updates.name.length > 120) {
      throw createError(400, "Project name must be 120 characters or fewer");
    }
  }

  if (
    !partial ||
    Object.prototype.hasOwnProperty.call(projectData, "description")
  ) {
    const description = partial
      ? projectData.description
      : (projectData.description ?? "");
    if (typeof description !== "string") {
      throw createError(400, "Project description must be a string");
    }
    updates.description = description.trim();
    if (updates.description.length > 2000) {
      throw createError(
        400,
        "Project description must be 2000 characters or fewer"
      );
    }
  }

  if (Object.prototype.hasOwnProperty.call(projectData, "status")) {
    if (!PROJECT_STATUSES.includes(projectData.status)) {
      throw createError(400, "A valid project status is required");
    }
    updates.status = projectData.status;
  }

  if (Object.prototype.hasOwnProperty.call(projectData, "dueDate")) {
    const value = projectData.dueDate;
    if (partial && value === null) {
      updates.dueDate = null;
    } else {
      if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        throw createError(400, "Due date must use YYYY-MM-DD format");
      }
      const dueDate = new Date(`${value}T00:00:00.000Z`);
      if (
        Number.isNaN(dueDate.getTime()) ||
        dueDate.toISOString().slice(0, 10) !== value
      ) {
        throw createError(400, "A valid due date is required");
      }
      updates.dueDate = dueDate;
    }
  }

  return updates;
};

const createProject = async (workspaceId, userId, projectData) => {
  requireObjectId(workspaceId, "workspace ID");
  requireObjectId(userId, "user ID");
  const projectFields = validateProjectData(projectData);
  await requireWorkspaceMember(workspaceId, userId);

  const project = await Project.create({
    ...projectFields,
    workspace: workspaceId,
    owner: userId,
  });
  await ProjectMember.create({
    project: project._id,
    user: userId,
    role: "manager",
  });
  return project;
};

const listWorkspaceProjects = async (workspaceId, userId) => {
  requireObjectId(workspaceId, "workspace ID");
  requireObjectId(userId, "user ID");
  await requireWorkspaceMember(workspaceId, userId);

  return Project.find({ workspace: workspaceId }).sort({ createdAt: -1 });
};

const projectDetail = async (projectId, userId) => {
  const { project } = await requireProjectAccess(projectId, userId);
  return project;
};

const updateProject = async (projectId, userId, projectData) => {
  const { project } = await requireProjectManager(projectId, userId);
  const updates = validateProjectData(projectData, true);
  project.set(updates);
  await project.save();
  return project;
};

const deleteProject = async (projectId, userId) => {
  const { project } = await requireProjectOwnerOrWorkspaceAdmin(
    projectId,
    userId
  );
  project.status = "archived";
  await project.save();
  return project;
};

const allProjectMember = async (projectId, userId) => {
  await requireProjectMembership(projectId, userId);
  return ProjectMember.find({ project: projectId })
    .populate("user", "name email avatar")
    .sort({ createdAt: 1 });
};

const validateProjectMemberData = (memberData = {}) => {
  if (
    !memberData ||
    typeof memberData !== "object" ||
    Array.isArray(memberData)
  ) {
    throw createError(400, "A project member object is required");
  }
  const unknownFields = Object.keys(memberData).filter(
    (field) => !["userId", "role"].includes(field)
  );
  if (unknownFields.length > 0) {
    throw createError(
      400,
      `Unsupported project member field: ${unknownFields[0]}`
    );
  }

  requireObjectId(memberData.userId, "user ID");
  const role = memberData.role ?? "member";
  if (!PROJECT_MEMBER_ROLES.includes(role)) {
    throw createError(400, "A valid project member role is required");
  }
  return { userId: memberData.userId, role };
};

const addProjectMember = async (projectId, requesterId, memberData) => {
  const { project } = await requireProjectManager(projectId, requesterId);
  const { userId, role } = validateProjectMemberData(memberData);
  await requireWorkspaceMember(project.workspace, userId);

  try {
    return await ProjectMember.create({
      project: projectId,
      user: userId,
      role,
    });
  } catch (error) {
    if (error?.code === 11000) {
      throw createError(409, "User is already a member of this project");
    }
    throw error;
  }
};

const removeMember = async (projectId, requesterId, userId) => {
  const { project } = await requireProjectManager(projectId, requesterId);
  requireObjectId(userId, "user ID");

  if (project.owner.toString() === userId.toString()) {
    throw createError(400, "The project owner cannot be removed");
  }

  const removedMember = await ProjectMember.findOneAndDelete({
    project: projectId,
    user: userId,
  });
  if (!removedMember) {
    throw createError(404, "Project member not found");
  }
  return removedMember;
};

const leaveProject = async (projectId, userId) => {
  requireObjectId(projectId, "project ID");
  requireObjectId(userId, "user ID");

  const project = await Project.findById(projectId);
  if (!project) {
    throw createError(404, "Project not found");
  }

  if (project.owner.toString() === userId.toString()) {
    throw createError(400, "The project owner cannot leave the project");
  }

  const removedMember = await ProjectMember.findOneAndDelete({
    project: projectId,
    user: userId,
  });
  if (!removedMember) {
    throw createError(404, "Project member not found");
  }
  return removedMember;
};

module.exports = {
  createProject,
  listWorkspaceProjects,
  projectDetail,
  updateProject,
  deleteProject,
  allProjectMember,
  addProjectMember,
  removeMember,
  leaveProject,
};
