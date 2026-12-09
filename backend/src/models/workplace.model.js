const mongoose = require("mongoose");

const workplaceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, maxlength: 500, default: "" },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);
const Workplace = mongoose.model("Workplace", workplaceSchema);

const workplaceMemberSchema = new mongoose.Schema(
  {
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workplace",
      required: true,
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    role: {
      type: String,
      enum: ["admin", "manager", "member"],
      default: "member",
    },
    joinedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);
workplaceMemberSchema.index({ workspace: 1, user: 1 }, { unique: true });

const WorkplaceMember = mongoose.model(
  "WorkplaceMember",
  workplaceMemberSchema
);

module.exports = { Workplace, WorkplaceMember };
