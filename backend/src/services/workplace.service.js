const crypto = require("crypto");
const mongoose = require("mongoose");
const {
  Workplace,
  WorkplaceMember,
  WORKPLACE_ICONS,
  WORKPLACE_COLORS,
  WORKPLACE_VISIBILITIES,
  WORKPLACE_STATUSES,
} = require("../models/workplace.model");
const User = require("../models/user.model");
const Invitation = require("../models/invitation.model");
const { sendInvitationEmail } = require("./email.service");

/** Builds an HTTP-compatible service error with the supplied status code. */
const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

/**
 * Validates route/model identifiers before Mongoose receives them.
 * @param {string} id Identifier from a route parameter.
 * @param {string} label Developer-facing name used in the error message.
 * @throws {Error} 400 when the identifier is not a valid MongoDB ObjectId.
 */
const requireObjectId = (id, label) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createError(400, `A valid ${label} is required`);
  }
};

/** Validates the email format used by workspace invitations. */
const validateInvitationEmail = (email) => {
  if (
    typeof email !== "string" ||
    email.length > 50 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    throw createError(400, "A valid email address is required");
  }
};

/** Loads a user or throws 404 when it does not exist. */
const requireUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw createError(404, "User not found");
  }
  return user;
};

/** Loads a workspace or throws 404 when it does not exist. */
const requireWorkspace = async (workspaceId) => {
  const workspace = await Workplace.findById(workspaceId);
  if (!workspace) {
    throw createError(404, "Workspace not found");
  }
  return workspace;
};

/** Loads and returns a user's membership, or throws 403 when absent. */
const checkMembership = async (workspaceId, userId) => {
  const membership = await WorkplaceMember.findOne({
    workspace: workspaceId,
    user: userId,
  });
  if (!membership) {
    throw createError(403, "You are not a member of this workspace");
  }
  return membership;
};

/**
 * Verifies membership and that the member role is in the allowed role list.
 * @param {string[]} allowedRoles Roles permitted to perform the action.
 * @returns {Promise<Object>} Matching WorkplaceMember document.
 */
const requireRole = async (workspaceId, userId, allowedRoles) => {
  const membership = await checkMembership(workspaceId, userId);
  if (!allowedRoles.includes(membership.role)) {
    throw createError(403, "You do not have permission for this action");
  }
  return membership;
};

/**
 * Creates a workspace and adds the owner as an admin member.
 * Enforces a five-workspace owner limit, trims input, and prevents duplicate
 * workspace names owned by the same user.
 * @returns {Promise<Object>} Created Workplace document.
 * @throws {Error} 400 for invalid input; 403 at the workspace limit; 404 for missing user; 409 for duplicate name.
 */
const createWorkspace = async (userId, workspaceData = {}) => {
  requireObjectId(userId, "user ID");
  await requireUser(userId);

  if (
    !workspaceData ||
    typeof workspaceData !== "object" ||
    Array.isArray(workspaceData)
  ) {
    throw createError(400, "A workspace object is required");
  }

  const allowedFields = new Set([
    "name",
    "description",
    "icon",
    "color",
    "visibility",
    "status",
  ]);
  const unknownFields = Object.keys(workspaceData).filter(
    (field) => !allowedFields.has(field)
  );
  if (unknownFields.length > 0) {
    throw createError(400, `Unsupported workspace field: ${unknownFields[0]}`);
  }

  if (typeof workspaceData.name !== "string" || !workspaceData.name.trim()) {
    throw createError(400, "Workspace name is required");
  }

  const workspaceCount = await Workplace.countDocuments({ owner: userId });
  if (workspaceCount >= 5) {
    throw createError(403, "Workspace limit reached");
  }

  const name = workspaceData.name.trim();
  if (name.length > 100) {
    throw createError(400, "Workspace name must be 100 characters or fewer");
  }
  const existingWorkspace = await Workplace.findOne({ name, owner: userId });
  if (existingWorkspace) {
    throw createError(409, "Workspace already exists");
  }

  const description = workspaceData.description ?? "";
  if (typeof description !== "string") {
    throw createError(400, "Workspace description must be a string");
  }
  if (description.length > 500) {
    throw createError(
      400,
      "Workspace description must be 500 characters or fewer"
    );
  }

  const icon = workspaceData.icon ?? "briefcase";
  if (!WORKPLACE_ICONS.includes(icon)) {
    throw createError(400, "A valid workspace icon is required");
  }

  const color = workspaceData.color ?? "#6D4AFF";
  if (!WORKPLACE_COLORS.includes(color)) {
    throw createError(400, "A valid workspace color is required");
  }

  const visibility = workspaceData.visibility ?? "private";
  if (!WORKPLACE_VISIBILITIES.includes(visibility)) {
    throw createError(400, "Workspace visibility must be private or public");
  }

  const status = workspaceData.status ?? "active";
  if (!WORKPLACE_STATUSES.includes(status)) {
    throw createError(400, "Workspace status must be active or inactive");
  }

  const workspace = await Workplace.create({
    name,
    description: description.trim(),
    icon,
    color,
    visibility,
    status,
    owner: userId,
  });

  await WorkplaceMember.create({
    workspace: workspace._id,
    user: userId,
    role: "admin",
  });

  return workspace;
};

/**
 * Lists workspaces where the user has a membership.
 * Results are ordered by membership creation time, most recent first.
 */
const listWorkspaces = async (userId) => {
  requireObjectId(userId, "user ID");
  await requireUser(userId);

  const memberships = await WorkplaceMember.find({ user: userId })
    .populate("workspace")
    .sort({ createdAt: -1 })
    .lean();

  return memberships.map((membership) => membership.workspace).filter(Boolean);
};

/**
 * Retrieves a workspace after verifying the requester is a member.
 * @returns {Promise<Object>} Workplace document.
 * @throws {Error} 403 for non-members; 404 for missing workspace.
 */
const getWorkspace = async (workspaceId, userId) => {
  requireObjectId(workspaceId, "workspace ID");
  const workspace = await requireWorkspace(workspaceId);

  if (!userId) {
    if (workspace.visibility === "public") {
      return workspace;
    }
    throw createError(404, "Workspace not found");
  }

  requireObjectId(userId, "user ID");
  const membership = await WorkplaceMember.findOne({
    workspace: workspaceId,
    user: userId,
  });
  if (!membership && workspace.visibility !== "public") {
    throw createError(403, "You are not a member of this workspace");
  }
  return workspace;
};

/**
 * Updates an existing workspace name and/or description.
 * Only admins may update the workspace; name and description length limits
 * and string types are validated before persistence.
 * @returns {Promise<Object>} Updated Workplace document.
 */
const updateWorkspace = async (workspaceId, userId, workspaceData = {}) => {
  requireObjectId(workspaceId, "workspace ID");
  requireObjectId(userId, "user ID");
  if (
    !workspaceData ||
    typeof workspaceData !== "object" ||
    Array.isArray(workspaceData)
  ) {
    throw createError(400, "A workspace object is required");
  }

  const workspace = await requireWorkspace(workspaceId);
  await requireRole(workspaceId, userId, ["admin"]);

  const allowedFields = new Set([
    "name",
    "description",
    "icon",
    "color",
    "visibility",
    "status",
  ]);
  const unknownFields = Object.keys(workspaceData).filter(
    (field) => !allowedFields.has(field)
  );
  if (unknownFields.length > 0) {
    throw createError(400, `Unsupported workspace field: ${unknownFields[0]}`);
  }

  const updates = {};

  if (Object.prototype.hasOwnProperty.call(workspaceData, "name")) {
    if (typeof workspaceData.name !== "string" || !workspaceData.name.trim()) {
      throw createError(400, "Workspace name is required");
    }
    if (workspaceData.name.trim().length > 100) {
      throw createError(400, "Workspace name must be 100 characters or fewer");
    }
    updates.name = workspaceData.name.trim();
  }

  if (Object.prototype.hasOwnProperty.call(workspaceData, "description")) {
    if (typeof workspaceData.description !== "string") {
      throw createError(400, "Workspace description must be a string");
    }
    if (workspaceData.description.length > 500) {
      throw createError(
        400,
        "Workspace description must be 500 characters or fewer"
      );
    }
    updates.description = workspaceData.description.trim();
  }

  if (Object.prototype.hasOwnProperty.call(workspaceData, "icon")) {
    if (!WORKPLACE_ICONS.includes(workspaceData.icon)) {
      throw createError(400, "A valid workspace icon is required");
    }
    updates.icon = workspaceData.icon;
  }

  if (Object.prototype.hasOwnProperty.call(workspaceData, "color")) {
    if (!WORKPLACE_COLORS.includes(workspaceData.color)) {
      throw createError(400, "A valid workspace color is required");
    }
    updates.color = workspaceData.color;
  }

  if (Object.prototype.hasOwnProperty.call(workspaceData, "visibility")) {
    if (!WORKPLACE_VISIBILITIES.includes(workspaceData.visibility)) {
      throw createError(400, "Workspace visibility must be private or public");
    }
    updates.visibility = workspaceData.visibility;
  }

  if (Object.prototype.hasOwnProperty.call(workspaceData, "status")) {
    if (!WORKPLACE_STATUSES.includes(workspaceData.status)) {
      throw createError(400, "Workspace status must be active or inactive");
    }
    updates.status = workspaceData.status;
  }

  if (Object.keys(updates).length === 0) {
    throw createError(400, "Provide a workspace field to update");
  }

  workspace.set(updates);
  await workspace.save();
  return workspace;
};

/**
 * Deletes a workspace if the requester is the owner or an admin.
 * Also removes workspace invitations and all membership records.
 * @returns {Promise<Object>} Deleted Workplace document.
 */
const deleteWorkspace = async (workspaceId, userId) => {
  requireObjectId(workspaceId, "workspace ID");
  requireObjectId(userId, "user ID");
  await requireUser(userId);
  const workspace = await requireWorkspace(workspaceId);
  const membership = await WorkplaceMember.findOne({
    workspace: workspaceId,
    user: userId,
  });
  const isOwner = workspace.owner.toString() === userId.toString();

  if (!isOwner && (!membership || membership.role !== "admin")) {
    throw createError(403, "Only the workspace owner or admins can delete it");
  }

  await Invitation.deleteMany({ workspace: workspaceId });
  await WorkplaceMember.deleteMany({ workspace: workspaceId });
  await Workplace.findByIdAndDelete(workspaceId);

  return workspace;
};

/**
 * Lists workspace members after verifying that the requester is a member.
 * Users are populated with name, email, and avatar; results are oldest first.
 */
const listWorkspaceMembers = async (workspaceId, userId) => {
  requireObjectId(workspaceId, "workspace ID");
  requireObjectId(userId, "user ID");
  await requireUser(userId);
  await requireWorkspace(workspaceId);
  await checkMembership(workspaceId, userId);

  return WorkplaceMember.find({ workspace: workspaceId })
    .populate("user", "name email avatar")
    .sort({ createdAt: 1 });
};

/**
 * Changes a member role.
 * Only admins may perform this action; the owner role cannot be changed,
 * and role values are restricted to admin, manager, or member.
 * @returns {Promise<Object>} Updated WorkplaceMember document.
 */
const updateMembersRole = async (workspaceId, requesterId, memberId, role) => {
  requireObjectId(workspaceId, "workspace ID");
  requireObjectId(requesterId, "requester ID");
  requireObjectId(memberId, "member ID");
  await requireUser(requesterId);
  await requireUser(memberId);
  const workspace = await requireWorkspace(workspaceId);
  await requireRole(workspaceId, requesterId, ["admin"]);

  if (!["admin", "manager", "member"].includes(role)) {
    throw createError(400, "A valid workspace role is required");
  }

  if (workspace.owner.toString() === memberId.toString()) {
    throw createError(400, "The workspace owner role cannot be changed");
  }

  const membership = await WorkplaceMember.findOne({
    workspace: workspaceId,
    user: memberId,
  });
  if (!membership) {
    throw createError(404, "Workspace member not found");
  }

  membership.role = role;
  await membership.save();
  return membership;
};

/**
 * Removes a member from a workspace.
 * Admins and managers may remove members, but the workspace owner cannot be removed.
 * @returns {Promise<Object>} Removed membership document.
 */
const removeWorkspaceMember = async (workspaceId, requesterId, memberId) => {
  requireObjectId(workspaceId, "workspace ID");
  requireObjectId(requesterId, "requester ID");
  requireObjectId(memberId, "member ID");
  await requireUser(requesterId);
  await requireUser(memberId);
  const workspace = await requireWorkspace(workspaceId);
  await requireRole(workspaceId, requesterId, ["admin", "manager"]);

  if (workspace.owner.toString() === memberId.toString()) {
    throw createError(400, "The workspace owner cannot be removed");
  }

  const removedMember = await WorkplaceMember.findOneAndDelete({
    workspace: workspaceId,
    user: memberId,
  });
  if (!removedMember) {
    throw createError(404, "Workspace member not found");
  }

  return removedMember;
};

/**
 * Allows an authenticated member to leave a workspace.
 * The workspace owner cannot leave the workspace.
 * @returns {Promise<Object>} Removed membership document.
 */
const leaveWorkspace = async (workspaceId, userId) => {
  requireObjectId(workspaceId, "workspace ID");
  requireObjectId(userId, "user ID");
  await requireUser(userId);
  const workspace = await requireWorkspace(workspaceId);

  if (workspace.owner.toString() === userId.toString()) {
    throw createError(400, "The workspace owner cannot leave the workspace");
  }

  const removedMember = await WorkplaceMember.findOneAndDelete({
    workspace: workspaceId,
    user: userId,
  });
  if (!removedMember) {
    throw createError(404, "Workspace member not found");
  }

  return removedMember;
};

/**
 * Creates a pending workspace invitation and sends its raw token by email.
 * Only admins and managers may invite users. Existing memberships and active
 * invitations are rejected. Only the token hash is persisted.
 * @param {string} workspaceId Target workspace.
 * @param {string} hostId Authenticated inviter.
 * @param {{email?: string, role?: string}} invitationData Invitee details.
 * @returns {Promise<Object>} Created Invitation document.
 */
const inviteWorkspaceMember = async (
  workspaceId,
  hostId,
  invitationData = {}
) => {
  requireObjectId(workspaceId, "workspace ID");
  requireObjectId(hostId, "host ID");
  await requireUser(hostId);
  const workspace = await requireWorkspace(workspaceId);
  await requireRole(workspaceId, hostId, ["admin", "manager"]);

  const email =
    typeof invitationData.email === "string"
      ? invitationData.email.trim().toLowerCase()
      : "";
  const role = invitationData.role || "member";

  validateInvitationEmail(email);
  if (!["manager", "member"].includes(role)) {
    throw createError(400, "A valid invitation role is required");
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    const existingMember = await WorkplaceMember.findOne({
      workspace: workspaceId,
      user: existingUser._id,
    });
    if (existingMember) {
      throw createError(400, "User is already a workspace member");
    }
  }

  const pendingInvitation = await Invitation.findOne({
    workspace: workspaceId,
    email,
    status: "pending",
  });
  if (pendingInvitation && pendingInvitation.expiresAt > new Date()) {
    throw createError(
      409,
      "An active invitation already exists for this email"
    );
  }

  const token = crypto.randomBytes(32).toString("base64url");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  // Persist only the token hash; the raw token is delivered to the invitee by email.
  const invitation = await Invitation.create({
    workspace: workspaceId,
    email,
    invitedBy: hostId,
    role,
    tokenHash,
    status: "pending",
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  try {
    await sendInvitationEmail(email, token, workspace.name);
  } catch (error) {
    await Invitation.deleteOne({
      _id: invitation._id,
      tokenHash,
      status: "pending",
    });
    throw error;
  }

  return invitation;
};

/** Hashes an invitation token for a constant-time-style database lookup. */
const hashInvitationToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

/**
 * Shared validator for invitation actions.
 * Checks token format, user identity, pending status, expiry, email ownership,
 * and workspace existence. Expired invitations are persisted as expired.
 * @returns {Promise<{invitation: Object, user: Object}>}
 */
const findActiveInvitation = async (token, userId) => {
  const normalizedToken = typeof token === "string" ? token.trim() : "";
  if (!normalizedToken) {
    throw createError(400, "A valid invitation token is required");
  }

  requireObjectId(userId, "user ID");
  const user = await requireUser(userId);
  const invitation = await Invitation.findOne({
    tokenHash: hashInvitationToken(normalizedToken),
    status: "pending",
  })
    .select("+tokenHash")
    .populate("workspace");

  if (!invitation) {
    throw createError(404, "Invitation not found or is no longer active");
  }

  if (invitation.expiresAt <= new Date()) {
    invitation.status = "expired";
    await invitation.save();
    throw createError(410, "Invitation has expired");
  }

  if (invitation.email !== user.email) {
    throw createError(403, "This invitation belongs to another email address");
  }

  if (!invitation.workspace) {
    throw createError(404, "Invited workspace not found");
  }

  return { invitation, user };
};

/**
 * Validates an invitation and returns public invitation details.
 * The stored token hash is not included in the result.
 */
const validateInvitation = async (token, userId) => {
  const { invitation } = await findActiveInvitation(token, userId);
  // Return public invitation details without exposing the stored token hash.
  return {
    _id: invitation._id,
    workspace: invitation.workspace,
    email: invitation.email,
    role: invitation.role,
    expiresAt: invitation.expiresAt,
  };
};

/**
 * Accepts a pending invitation for the authenticated user.
 * Creates a workspace membership, marks the invitation accepted, and rejects
 * duplicate membership with 409.
 * @returns {Promise<Object>} Created WorkplaceMember document.
 */
const acceptInvitation = async (token, userId) => {
  const { invitation, user } = await findActiveInvitation(token, userId);

  const existingMember = await WorkplaceMember.findOne({
    workspace: invitation.workspace._id,
    user: user._id,
  });
  if (existingMember) {
    throw createError(409, "You are already a member of this workspace");
  }

  let membership;
  try {
    membership = await WorkplaceMember.create({
      workspace: invitation.workspace._id,
      user: user._id,
      role: invitation.role,
    });
  } catch (error) {
    if (error && error.code === 11000) {
      throw createError(409, "You are already a member of this workspace");
    }
    throw error;
  }

  invitation.status = "accepted";
  await invitation.save();

  return membership;
};

/**
 * Declines a pending invitation for the authenticated user.
 * Marks the invitation declined and returns the updated invitation document.
 */
const declineInvitation = async (token, userId) => {
  const { invitation } = await findActiveInvitation(token, userId);

  invitation.status = "declined";
  await invitation.save();

  return invitation;
};

module.exports = {
  createWorkspace,
  listWorkspaces,
  getWorkspace,
  updateWorkspace,
  deleteWorkspace,
  listWorkspaceMembers,
  updateMembersRole,
  removeWorkspaceMember,
  leaveWorkspace,
  inviteWorkspaceMember,
  validateInvitation,
  acceptInvitation,
  declineInvitation,
};
