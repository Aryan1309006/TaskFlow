const express = require("express");
const verifyJWT = require("../middleware/auth.middelwere");
const { listProjectActivities } = require("../controllers/activity.controller");

const router = express.Router();

router.get("/projects/:projectId/activities", verifyJWT, listProjectActivities);

module.exports = router;
