const express = require("express");
const verifyJWT = require("../middleware/auth.middelwere");
const router = express.Router();
const {
  validateInvitation,
  acceptInvitation,
  declineInvitation,
} = require("../controllers/workplace.controller");

/**
 * Invitation routes
 * Auth: Bearer/cookie JWT
 *
 * GET /api/invitations/:token
 * Action: validates a pending invitation and verifies the JWT user's email.
 *
 * POST /api/invitations/:token/accept
 * Action: creates the user's membership and marks the invitation accepted.
 *
 * POST /api/invitations/:token/decline
 * Action: marks the pending invitation declined.
 */
router.get("/:token", verifyJWT, validateInvitation);
router.post("/:token/accept", verifyJWT, acceptInvitation);
router.post("/:token/decline", verifyJWT, declineInvitation);

module.exports = router;
