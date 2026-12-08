const mongoose = require("mongoose");

const invitationSchem = new mongoose.Schema(
  {
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },
    email: { type: String, required: true, lowercase: true, trim: true },
    invitedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: { type: String, enum: ["manager", "member"], default: "member" },
    tokenHash: { type: String, required: true, select: false },
    status: {
      type: String,
      enum: ["pending", "accepted", "revoked", "expired"],
      default: "pending",
    },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);


module.exports = mongoose.model("Invitation", invitationSchema);

// Add TTL index on expiresAt if expired invitations can be physically removed.
// If invitation history is required, mark expired instead of relying only on TTL deletion.
