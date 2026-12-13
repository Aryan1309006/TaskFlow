const express = require("express");
const verifyJWT = require("../middleware/auth.middelwere");
const { verifyOptionalJWT } = require("../middleware/auth.middelwere");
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
  leaveWorkspace,
  inviteWorkspaceMember,
} = require("../controllers/workplace.controller");

/**
 * GET /api/workspaces
 * Auth: Bearer/cookie JWT
 * Action: lists workspaces where the authenticated user is a member.
 *
 * POST /api/workspaces
 * Auth: Bearer/cookie JWT
 * Body: { name: string, description?: string, icon?: string, color?: string,
 *         visibility?: "private" | "public", status?: "active" | "inactive" }
 * Action: creates a workspace owned by the authenticated user.
 */
router
  .route("/")
  .post(verifyJWT, createWorkspace)
  .get(verifyJWT, listWorkspaces);

/**
 * GET /api/workspaces/:workspaceId
 * Auth: optional for public workspaces; required for private workspaces.
 * Action: returns workspace details without granting edit/member access.
 *
 * PATCH /api/workspaces/:workspaceId
 * Auth: Bearer/cookie JWT
 * Body: { name?: string, description?: string, icon?: string, color?: string,
 *         visibility?: "private" | "public", status?: "active" | "inactive" }
 * Action: updates a workspace as an admin.
 *
 * DELETE /api/workspaces/:workspaceId
 * Auth: Bearer/cookie JWT
 * Action: owner or admin deletes the workspace and related memberships/invitations.
 */
router
  .route("/:workspaceId")
  .get(verifyOptionalJWT, getWorkspace)
  .patch(verifyJWT, updateWorkspace)
  .delete(verifyJWT, deleteWorkspace);

/**
 * GET /api/workspaces/:workspaceId/members
 * Auth: Bearer/cookie JWT
 * Action: lists workspace members. The authenticated user must be a member.
 */
router.route("/:workspaceId/members").get(verifyJWT, listWorkspaceMembers);

/**
 * PATCH /api/workspaces/:workspaceId/members/:userId
 * Auth: Bearer/cookie JWT
 * Body: { role: "admin" | "manager" | "member" }
 * Action: admin changes a target member's role; the owner role cannot change.
 *
 * DELETE /api/workspaces/:workspaceId/members/:userId
 * Auth: Bearer/cookie JWT
 * Action: admin/manager removes a member; the workspace owner cannot be removed.
 */
router
  .route("/:workspaceId/members/:userId")
  .patch(verifyJWT, updateWorkspaceMemberRole)
  .delete(verifyJWT, removeWorkspaceMember);

/**
 * POST /api/workspaces/:workspaceId/leave
 * Auth: Bearer/cookie JWT
 * Action: authenticated member leaves the workspace (owner cannot leave).
 */
router.post("/:workspaceId/leave", verifyJWT, leaveWorkspace);

/**
 * POST /api/workspaces/:workspaceId/invitations
 * Auth: Bearer/cookie JWT
 * Body: { email: string, role?: "manager" | "member" }
 * Action: admin/manager creates and emails a 24-hour workspace invitation.
 */
router.post("/:workspaceId/invitations", verifyJWT, inviteWorkspaceMember);

module.exports = router;
