const ApiResponse = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const {
  listProjectActivities: listProjectActivitiesService,
} = require("../services/activity.service");

const listProjectActivities = asyncHandler(async (req, res) => {
  const result = await listProjectActivitiesService(
    req.params.projectId,
    req.user._id,
    req.query
  );
  res.status(200).json(new ApiResponse(200, result, "Activities listed"));
});

module.exports = { listProjectActivities };
