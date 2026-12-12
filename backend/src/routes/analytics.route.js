const express = require("express");
const verifyJWT = require("../middleware/auth.middelwere");
const {
  getAnalyticsOverview,
  getTasksByStatus,
  getTasksByPriority,
  getCompletionTrend,
  getTeamWorkload,
} = require("../controllers/analytics.controller");

const router = express.Router();

router.get("/overview", verifyJWT, getAnalyticsOverview);
router.get("/tasks-by-status", verifyJWT, getTasksByStatus);
router.get("/tasks-by-priority", verifyJWT, getTasksByPriority);
router.get("/completion-trend", verifyJWT, getCompletionTrend);
router.get("/team-workload", verifyJWT, getTeamWorkload);

module.exports = router;
