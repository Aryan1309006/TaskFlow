const express = require("express");
const verifyJWT = require("../middleware/auth.middelwere");
const {
  projectDetail,
  updateProject,
  deleteProject,
  allProjectMember,
  addProjectMember,
  removeMember,
  leaveProject,
} = require("../controllers/project.controller");

const router = express.Router();

router
  .route("/:projectId")
  .all(verifyJWT)
  .get(projectDetail)
  .patch(updateProject)
  .delete(deleteProject);

router
  .route("/:projectId/members")
  .all(verifyJWT)
  .get(allProjectMember)
  .post(addProjectMember);

router.route("/:projectId/members/:userId").all(verifyJWT).delete(removeMember);

router.post("/:projectId/leave", verifyJWT, leaveProject);

module.exports = router;
