const { Activity } = require("../models/comment.model");
const {
  createError,
  requireProjectMember,
} = require("./resourceAccess.service");

const recordActivity = (activity) => Activity.create(activity);

const listProjectActivities = async (projectId, userId, query) => {
  await requireProjectMember(projectId, userId);
  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? 20 : Number(query.limit);
  if (!Number.isInteger(page) || page < 1 || page > 100000) {
    throw createError(400, "Page must be an integer between 1 and 100000");
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw createError(400, "Limit must be an integer between 1 and 100");
  }

  const filter = { project: projectId };
  const [total, activities] = await Promise.all([
    Activity.countDocuments(filter),
    Activity.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("actor", "name email avatar")
      .populate("task", "title status"),
  ]);
  return {
    activities,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

module.exports = { listProjectActivities, recordActivity };
