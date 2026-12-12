const ApiResponse = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const {
  listNotifications: listNotificationsService,
  markNotificationRead: markNotificationReadService,
  markAllNotificationsRead: markAllNotificationsReadService,
  deleteNotification: deleteNotificationService,
} = require("../services/notification.service");

const listNotifications = asyncHandler(async (req, res) => {
  const result = await listNotificationsService(req.user._id, req.query);
  res.status(200).json(new ApiResponse(200, result, "Notifications listed"));
});

const markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await markNotificationReadService(
    req.params.notificationId,
    req.user._id
  );
  res
    .status(200)
    .json(new ApiResponse(200, notification, "Notification marked as read"));
});

const markAllNotificationsRead = asyncHandler(async (req, res) => {
  const result = await markAllNotificationsReadService(req.user._id);
  res
    .status(200)
    .json(new ApiResponse(200, result, "Notifications marked as read"));
});

const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await deleteNotificationService(
    req.params.notificationId,
    req.user._id
  );
  res
    .status(200)
    .json(new ApiResponse(200, notification, "Notification deleted"));
});

module.exports = {
  listNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
};
