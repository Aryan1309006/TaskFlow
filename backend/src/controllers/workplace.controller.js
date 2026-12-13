const ApiResponse = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const {
  createWorkspace: createWorkspaceService,
  listWorkspaces: listWorkspacesService,
  getWorkspace: getWorkspaceService,
  updateWorkspace: updateWorkspaceService,
  deleteWorkspace: deleteWorkspaceService,
  listWorkspaceMembers: listWorkspaceMembersService,
  updateMembersRole: updateMembersRoleService,
  removeWorkspaceMember: removeWorkspaceMemberService,
  leaveWorkspace: leaveWorkspaceService,
  inviteWorkspaceMember: inviteWorkspaceMemberServices,
  validateInvitation: validateInvitationService,
  acceptInvitation: acceptInvitationService,
  declineInvitation: declineInvitationService,
} = require("../services/workplace.service");

/**
 * POST /workspaces
 * Creates a workspace owned by the authenticated user.
 * Reads the workspace name and optional description from req.body, delegates
 * validation/persistence to the workplace service, and returns HTTP 201.
 */
const createWorkspace = asyncHandler(async (req, res) => {
  const workspaceData = req.body;
  const userId = req.user._id;
  const workspace = await createWorkspaceService(userId, workspaceData);
  res
    .status(201)
    .json(new ApiResponse(201, workspace, "Workspace created successfully"));
});

/**
 * GET /workspaces
 * Lists every workspace for the authenticated user.
 * Membership is resolved by the workplace service and the result is returned
 * in the standard API response envelope with HTTP 200.
 */
const listWorkspaces = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const workspaces = await listWorkspacesService(userId);
  res
    .status(200)
    .json(new ApiResponse(200, workspaces, "Workspaces listed successfully"));
});

/**
 * GET /workspaces/:workspaceId
 * Retrieves one workspace after the service verifies that req.user is a member.
 * The workspace ID comes from the route parameter.
 */
const getWorkspace = asyncHandler(async (req, res) => {
  const workspaceId = req.params.workspaceId;
  const workspace = await getWorkspaceService(workspaceId, req.user?._id);
  res
    .status(200)
    .json(new ApiResponse(200, workspace, "Workspace retrieved successfully"));
});

/**
 * PATCH /workspaces/:workspaceId
 * Updates the authenticated user's workspace name and/or description.
 * The service enforces admin authorization and allowed field constraints.
 */
const updateWorkspace = asyncHandler(async (req, res) => {
  const workspace = await updateWorkspaceService(
    req.params.workspaceId,
    req.user._id,
    req.body
  );
  res
    .status(200)
    .json(new ApiResponse(200, workspace, "Workspace updated successfully"));
});

/**
 * DELETE /workspaces/:workspaceId
 * Deletes a workspace and delegates owner/admin authorization to the service.
 * The response includes the deleted workspace document.
 */
const deleteWorkspace = asyncHandler(async (req, res) => {
  const workspace = await deleteWorkspaceService(
    req.params.workspaceId,
    req.user._id
  );
  res
    .status(200)
    .json(new ApiResponse(200, workspace, "Workspace deleted successfully"));
});

/**
 * GET /workspaces/:workspaceId/members
 * Returns all members of a workspace as the authenticated member must belong
 * to the workspace. Authorization is checked by the service.
 */
const listWorkspaceMembers = asyncHandler(async (req, res) => {
  const members = await listWorkspaceMembersService(
    req.params.workspaceId,
    req.user._id
  );
  res
    .status(200)
    .json(
      new ApiResponse(200, members, "Workspace members fetched successfully")
    );
});

/**
 * PATCH /workspaces/:workspaceId/members/:userId
 * Changes a target member's workspace role using the authenticated requester.
 * The role is validated and authorization is enforced by the workplace service.
 */
const updateWorkspaceMemberRole = asyncHandler(async (req, res) => {
  const changedRole = await updateMembersRoleService(
    req.params.workspaceId,
    req.user._id,
    req.params.userId,
    req.body?.role
  );
  res
    .status(200)
    .json(new ApiResponse(200, changedRole, "Members role changed"));
});

/**
 * DELETE /workspaces/:workspaceId/members/:userId
 * Removes a workspace member identified by the route parameter.
 * Owner protection and requester authorization are handled by the service.
 */
const removeWorkspaceMember = asyncHandler(async (req, res) => {
  const removedMember = await removeWorkspaceMemberService(
    req.params.workspaceId,
    req.user._id,
    req.params.userId
  );
  res
    .status(200)
    .json(new ApiResponse(200, removedMember, "Workspace member removed"));
});

/**
 * POST /workspaces/:workspaceId/invitations
 * Creates and sends a workspace invitation using the email and role in req.body.
 * The authenticated user's ID is passed as the inviter.
 */
const inviteWorkspaceMember = asyncHandler(async (req, res) => {
  const invitation = await inviteWorkspaceMemberServices(
    req.params.workspaceId,
    req.user._id,
    req.body
  );
  res
    .status(200)
    .json(new ApiResponse(200, invitation, "Invitation sent successfully"));
});

/**
 * GET /invitations/:token
 * Validates an invitation for the authenticated user.
 * The JWT identity is used as the invitee, and the service verifies that the
 * invitation belongs to that user's email address.
 */
const validateInvitation = asyncHandler(async (req, res) => {
  const invitation = await validateInvitationService(
    req.params.token,
    req.user._id
  );
  res.status(200).json(new ApiResponse(200, invitation, "Invitation is valid"));
});

/**
 * POST /invitations/:token/accept
 * Accepts an invitation and adds the authenticated user to the workspace.
 * Pending status and token ownership/expiry checks are performed by the service.
 */
const acceptInvitation = asyncHandler(async (req, res) => {
  const membership = await acceptInvitationService(
    req.params.token,
    req.user._id
  );
  res.status(200).json(new ApiResponse(200, membership, "Invitation accepted"));
});

/**
 * POST /invitations/:token/decline
 * Declines an invitation for the authenticated user after service validation.
 * The invitation is marked as declined and returned with HTTP 200.
 */
const declineInvitation = asyncHandler(async (req, res) => {
  const invitation = await declineInvitationService(
    req.params.token,
    req.user._id
  );
  res.status(200).json(new ApiResponse(200, invitation, "Invitation declined"));
});

/**
 * POST /workspaces/:workspaceId/leave
 * Allows the authenticated user to leave a workspace they are a member of.
 */
const leaveWorkspace = asyncHandler(async (req, res) => {
  const removedMember = await leaveWorkspaceService(
    req.params.workspaceId,
    req.user._id
  );
  res
    .status(200)
    .json(new ApiResponse(200, removedMember, "Left workspace"));
});

module.exports = {
  createWorkspace,
  listWorkspaces,
  getWorkspace,
  updateWorkspace,
  deleteWorkspace,
  listWorkspaceMembers,
  updateWorkspaceMemberRole,
  removeWorkspaceMember,
  leaveWorkspace,
  inviteWorkspaceMember,
  validateInvitation,
  acceptInvitation,
  declineInvitation,
};
