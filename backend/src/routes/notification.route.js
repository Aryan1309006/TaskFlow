const express = require("express");
const verifyJWT = require("../middleware/auth.middelwere");
const {
  listNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} = require("../controllers/notification.controller");

const router = express.Router();

router.get("/", verifyJWT, listNotifications);
router.patch("/read-all", verifyJWT, markAllNotificationsRead);
router.patch("/:notificationId/read", verifyJWT, markNotificationRead);
router.delete("/:notificationId", verifyJWT, deleteNotification);

module.exports = router;
