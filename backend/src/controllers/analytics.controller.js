const ApiResponse = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const {
  getAnalyticsOverview: getAnalyticsOverviewService,
  getTasksByStatus: getTasksByStatusService,
  getTasksByPriority: getTasksByPriorityService,
  getCompletionTrend: getCompletionTrendService,
  getTeamWorkload: getTeamWorkloadService,
} = require("../services/analytics.service");

const getAnalyticsOverview = asyncHandler(async (req, res) => {
  const result = await getAnalyticsOverviewService(req.user._id, req.query);
  res.status(200).json(new ApiResponse(200, result, "Analytics overview"));
});

const getTasksByStatus = asyncHandler(async (req, res) => {
  const result = await getTasksByStatusService(req.user._id, req.query);
  res.status(200).json(new ApiResponse(200, result, "Task status counts"));
});

const getTasksByPriority = asyncHandler(async (req, res) => {
  const result = await getTasksByPriorityService(req.user._id, req.query);
  res.status(200).json(new ApiResponse(200, result, "Task priority counts"));
});

const getCompletionTrend = asyncHandler(async (req, res) => {
  const result = await getCompletionTrendService(req.user._id, req.query);
  res.status(200).json(new ApiResponse(200, result, "Completion trend"));
});

const getTeamWorkload = asyncHandler(async (req, res) => {
  const result = await getTeamWorkloadService(req.user._id, req.query);
  res.status(200).json(new ApiResponse(200, result, "Team workload"));
});

module.exports = {
  getAnalyticsOverview,
  getTasksByStatus,
  getTasksByPriority,
  getCompletionTrend,
  getTeamWorkload,
};
