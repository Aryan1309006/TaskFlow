const express = require("express");
const verifyJWT = require("../middleware/auth.middelwere");
const router = express.Router();
const {
  createWorkspace,
  listWorkspaces,
  getWorkspace,
  updateWorkspace,
  deleteWorkspace,
  listWorkspaceMembers,
  updateWorkspaceMemberRole,
  removeWorkspaceMember,
  inviteWorkspaceMember,
  validateInvitation,
  acceptInvitation,
  declineInvitation,
} = require("../controllers/workplace.controller");

// Workspace collection: authenticated users create workspaces or list memberships.
router
  .route("/workspaces")
  .post(verifyJWT, createWorkspace)
  .get(verifyJWT, listWorkspaces);

// Individual workspace: read, update, or delete a workspace by its ID.
router
  .route("/workspaces/:workspaceId")
  .get(verifyJWT, getWorkspace)
  .patch(verifyJWT, updateWorkspace)
  .delete(verifyJWT, deleteWorkspace);

// Workspace-member collection: list members for an existing workspace.
router
  .route("/workspaces/:workspaceId/members")
  .get(verifyJWT, listWorkspaceMembers);

// Individual member: change role or remove a member from the workspace.
router
  .route("/workspaces/:workspaceId/members/:userId")
  .patch(verifyJWT, updateWorkspaceMemberRole)
  .delete(verifyJWT, removeWorkspaceMember);

// Invitation creation: invites an email address to join a workspace.
router.post(
  "/workspaces/:workspaceId/invitations",
  verifyJWT,
  inviteWorkspaceMember
);

// Invitation lookup, acceptance, and decline actions use a single-use opaque token.
router.get("/invitations/:token", verifyJWT, validateInvitation);
router.post("/invitations/:token/accept", verifyJWT, acceptInvitation);
router.post("/invitations/:token/decline", verifyJWT, declineInvitation);

module.exports = router;
