const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, maxlength: 5000, default: "" },
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workplace",
      required: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    assignee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["todo", "in-progress", "in-review", "done"],
      default: "todo",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
    labels: [{ type: String, trim: true }],
    position: { type: Number, default: 0 },
    dueDate: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    attachments: [{ url: String, publicId: String, fileName: String }],
  },
  { timestamps: true }
);

taskSchema.index({ workspace: 1, project: 1, position: 1 });
taskSchema.index({ project: 1, status: 1, position: 1 });
taskSchema.index({ workspace: 1, assignee: 1, status: 1 });
taskSchema.index({ project: 1, dueDate: 1 });

module.exports = mongoose.model("Task", taskSchema);
