const express = require("express");
const verifyJWT = require("../middleware/auth.middelwere");
const {
  createProject,
  listWorkspaceProjects,
} = require("../controllers/project.controller");

const router = express.Router();

router
  .route("/:workspaceId/projects")
  .all(verifyJWT)
  .post(createProject)
  .get(listWorkspaceProjects);

module.exports = router;
