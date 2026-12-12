const { Notification } = require("../models/comment.model");
const { createError, requireObjectId } = require("./resourceAccess.service");

const parsePagination = (query) => {
  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? 20 : Number(query.limit);
  if (!Number.isInteger(page) || page < 1 || page > 100000) {
    throw createError(400, "Page must be an integer between 1 and 100000");
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw createError(400, "Limit must be an integer between 1 and 100");
  }
  return { page, limit };
};

const listNotifications = async (userId, query) => {
  requireObjectId(userId, "user ID");
  const { page, limit } = parsePagination(query);
  const filter = { recipient: userId };
  if (query.unread !== undefined) {
    if (!["true", "false"].includes(query.unread)) {
      throw createError(400, "Unread filter must be true or false");
    }
    filter.isRead = query.unread === "true";
  }

  const [total, notifications] = await Promise.all([
    Notification.countDocuments(filter),
    Notification.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("sender", "name avatar"),
  ]);
  return {
    notifications,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

const markNotificationRead = async (notificationId, userId) => {
  requireObjectId(notificationId, "notification ID");
  requireObjectId(userId, "user ID");
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, recipient: userId },
    { $set: { isRead: true } },
    { new: true, runValidators: true }
  ).populate("sender", "name avatar");
  if (!notification) {
    throw createError(404, "Notification not found");
  }
  return notification;
};

const markAllNotificationsRead = async (userId) => {
  requireObjectId(userId, "user ID");
  const result = await Notification.updateMany(
    { recipient: userId, isRead: false },
    { $set: { isRead: true } }
  );
  return { modifiedCount: result.modifiedCount };
};

const deleteNotification = async (notificationId, userId) => {
  requireObjectId(notificationId, "notification ID");
  requireObjectId(userId, "user ID");
  const notification = await Notification.findOneAndDelete({
    _id: notificationId,
    recipient: userId,
  });
  if (!notification) {
    throw createError(404, "Notification not found");
  }
  return notification;
};

module.exports = {
  listNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
};
