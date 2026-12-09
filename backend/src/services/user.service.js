const bcrypt = require("bcrypt");
const User = require("../models/user.model");
const {
  createError,
  revokeUserRefreshSessions,
  toPublicUser,
  validatePassword,
} = require("./auth.service");

const updateProfile = async (userId, profile = {}) => {
  if (!profile || typeof profile !== "object" || Array.isArray(profile)) {
    throw createError(400, "A profile object is required.");
  }

  const updates = {};
  if (Object.prototype.hasOwnProperty.call(profile, "name")) {
    if (
      typeof profile.name !== "string" ||
      profile.name.trim().length < 2 ||
      profile.name.trim().length > 80
    ) {
      throw createError(400, "Name must be between 2 and 80 characters.");
    }
    updates.name = profile.name.trim();
  }

  if (Object.prototype.hasOwnProperty.call(profile, "avatar")) {
    if (typeof profile.avatar !== "string" || profile.avatar.length > 2048) {
      throw createError(400, "Avatar must be a string up to 2048 characters.");
    }
    updates.avatar = profile.avatar.trim();
  }

  if (Object.keys(updates).length === 0) {
    throw createError(400, "Provide a name or avatar to update.");
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: updates },
    { new: true, runValidators: true }
  ).select("-passwordhash");
  if (!user) {
    throw createError(404, "User not found.");
  }
  return toPublicUser(user);
};

const changePassword = async (
  userId,
  { currentPassword, newPassword } = {}
) => {
  if (typeof currentPassword !== "string" || currentPassword.length === 0) {
    throw createError(400, "Current password is required.");
  }
  validatePassword(newPassword);
  if (currentPassword === newPassword) {
    throw createError(
      400,
      "New password must differ from the current password."
    );
  }

  const user = await User.findById(userId).select("+passwordhash");
  if (!user) {
    throw createError(404, "User not found.");
  }
  if (!(await bcrypt.compare(currentPassword, user.passwordhash))) {
    throw createError(401, "Current password is incorrect.");
  }

  user.passwordhash = newPassword;
  user.passwordChangedAt = new Date(Date.now() - 1000);
  await user.save();
  await revokeUserRefreshSessions(userId);
  return toPublicUser(user);
};

module.exports = { updateProfile, changePassword };
