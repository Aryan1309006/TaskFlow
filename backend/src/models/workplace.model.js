const mongoose = require("mongoose");

const WORKPLACE_ICONS = [
  "briefcase",
  "users",
  "rocket",
  "code",
  "palette",
  "building",
];
const WORKPLACE_COLORS = ["#6D4AFF", "#3B82F6", "#22C55E", "#F97316"];
const WORKPLACE_VISIBILITIES = ["private", "public"];
const WORKPLACE_STATUSES = ["active", "inactive"];

const workplaceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, maxlength: 500, default: "" },
    icon: {
      type: String,
      enum: WORKPLACE_ICONS,
      default: "briefcase",
    },
    color: {
      type: String,
      enum: WORKPLACE_COLORS,
      default: "#6D4AFF",
    },
    visibility: {
      type: String,
      enum: WORKPLACE_VISIBILITIES,
      default: "private",
    },
    status: {
      type: String,
      enum: WORKPLACE_STATUSES,
      default: "active",
    },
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

module.exports = {
  Workplace,
  WorkplaceMember,
  WORKPLACE_ICONS,
  WORKPLACE_COLORS,
  WORKPLACE_VISIBILITIES,
  WORKPLACE_STATUSES,
};
