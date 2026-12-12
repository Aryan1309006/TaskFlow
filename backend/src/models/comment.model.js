const mongoose = require("mongoose");
const ObjectId = mongoose.Schema.Types.ObjectId;

const commentSchema = new mongoose.Schema(
  {
    task: { type: mongoose.Schema.Types.ObjectId, ref: "Task", required: true },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: { type: String, required: true, trim: true, maxlength: 3000 },
  },
  { timestamps: true }
);

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: ObjectId, ref: "User", required: true },
    sender: { type: ObjectId, ref: "User", default: null },
    type: { type: String, required: true },
    message: { type: String, required: true, maxlength: 300 },
    resourceType: {
      type: String,
      enum: ["project", "task", "comment", "invitation"],
    },
    resourceId: { type: ObjectId },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const activitySchema = new mongoose.Schema(
  {
    workspace: { type: ObjectId, ref: "Workplace", required: true },
    project: { type: ObjectId, ref: "Project", required: true },
    task: { type: ObjectId, ref: "Task", default: null },
    actor: { type: ObjectId, ref: "User", required: true },
    action: { type: String, required: true },
    metadata: { type: Object, default: {} },
  },
  { timestamps: true }
);

commentSchema.index({ task: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, isRead: 1 });
activitySchema.index({ project: 1, createdAt: -1 });
activitySchema.index({ workspace: 1, createdAt: -1 });

const Comment = mongoose.model("Comment", commentSchema);

const Notification = mongoose.model("Notification", notificationSchema);
const Activity = mongoose.model("Activity", activitySchema);
module.exports = { Comment, Notification, Activity };
