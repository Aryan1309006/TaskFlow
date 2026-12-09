const bcrypt = require("bcrypt");
const crypto = require("crypto");
const User = require("../models/user.model");
const RefreshSession = require("../models/refresh-session.model");
const { sendPasswordResetEmail } = require("./email.service");

const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000;

const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const normalizeEmail = (email) => email.trim().toLowerCase();

const validateEmail = (email) => {
  if (
    typeof email !== "string" ||
    email.trim().length > 50 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    throw createError(400, "A valid email address is required.");
  }
};

const validatePassword = (password) => {
  if (
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw createError(400, "Password must be between 8 and 72 bytes.");
  }
};

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const createOpaqueToken = () => crypto.randomBytes(32).toString("base64url");

const toPublicUser = (user) => {
  const publicUser = user.toObject ? user.toObject() : { ...user };
  delete publicUser.passwordhash;
  delete publicUser.passwordResetTokenHash;
  delete publicUser.passwordResetExpiresAt;
  delete publicUser.passwordChangedAt;
  return publicUser;
};

const registerUser = async ({ name, email, password } = {}) => {
  if (
    typeof name !== "string" ||
    name.trim().length < 2 ||
    name.trim().length > 80
  ) {
    throw createError(400, "Name must be between 2 and 80 characters.");
  }
  validateEmail(email);
  validatePassword(password);

  try {
    const user = await User.create({
      name: name.trim(),
      email: normalizeEmail(email),
      passwordhash: password,
    });
    return toPublicUser(user);
  } catch (error) {
    if (error.code === 11000) {
      throw createError(409, "An account with this email already exists.");
    }
    throw error;
  }
};

const loginUser = async ({ email, password } = {}) => {
  validateEmail(email);
  if (typeof password !== "string" || password.length === 0) {
    throw createError(400, "Email and password are required.");
  }

  const user = await User.findOne({ email: normalizeEmail(email) }).select(
    "+passwordhash"
  );
  if (!user || !(await bcrypt.compare(password, user.passwordhash))) {
    throw createError(401, "Invalid email or password.");
  }
  return toPublicUser(user);
};

const createRefreshSession = async (userId) => {
  const refreshToken = createOpaqueToken();
  await RefreshSession.create({
    user: userId,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
  });
  return refreshToken;
};

const rotateRefreshSession = async (refreshToken) => {
  if (typeof refreshToken !== "string" || !refreshToken) {
    throw createError(401, "Refresh token is required.");
  }

  const nextRefreshToken = createOpaqueToken();
  const session = await RefreshSession.findOneAndUpdate(
    {
      tokenHash: hashToken(refreshToken),
      expiresAt: { $gt: new Date() },
    },
    {
      $set: {
        tokenHash: hashToken(nextRefreshToken),
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
      },
    },
    { new: true, runValidators: true }
  )
    .populate("user", "name email avatar isEmailVerified")
    .exec();

  if (!session || !session.user) {
    throw createError(401, "Refresh token is invalid or expired.");
  }

  return { user: toPublicUser(session.user), refreshToken: nextRefreshToken };
};

const revokeRefreshSession = async (refreshToken) => {
  if (typeof refreshToken === "string" && refreshToken) {
    await RefreshSession.deleteOne({ tokenHash: hashToken(refreshToken) });
  }
};

const revokeUserRefreshSessions = async (userId) => {
  await RefreshSession.deleteMany({ user: userId });
};

const requestPasswordReset = async ({ email } = {}) => {
  validateEmail(email);

  const user = await User.findOne({ email: normalizeEmail(email) });
  if (!user) {
    return;
  }

  const resetToken = createOpaqueToken();
  const tokenHash = hashToken(resetToken);
  await User.updateOne(
    { _id: user._id },
    {
      $set: {
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: new Date(Date.now() + PASSWORD_RESET_TTL_MS),
      },
    }
  );

  try {
    await sendPasswordResetEmail(user.email, resetToken);
  } catch (error) {
    console.error("Password-reset email delivery failed:", error.message);
    try {
      await User.updateOne(
        { _id: user._id, passwordResetTokenHash: tokenHash },
        { $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 } }
      );
    } catch (cleanupError) {
      console.error(
        "Could not clear undelivered password-reset token:",
        cleanupError.message
      );
    }
  }
};

const resetPassword = async (token, password) => {
  if (typeof token !== "string" || !token) {
    throw createError(400, "Reset token is invalid or expired.");
  }
  validatePassword(password);

  const passwordhash = await bcrypt.hash(password, 10);
  const user = await User.findOneAndUpdate(
    {
      passwordResetTokenHash: hashToken(token),
      passwordResetExpiresAt: { $gt: new Date() },
    },
    {
      $set: {
        passwordhash,
        passwordChangedAt: new Date(Date.now() - 1000),
      },
      $unset: {
        passwordResetTokenHash: 1,
        passwordResetExpiresAt: 1,
      },
    },
    { new: true, runValidators: true }
  );

  if (!user) {
    throw createError(400, "Reset token is invalid or expired.");
  }

  await revokeUserRefreshSessions(user._id);
};

module.exports = {
  registerUser,
  loginUser,
  createRefreshSession,
  rotateRefreshSession,
  revokeRefreshSession,
  revokeUserRefreshSessions,
  requestPasswordReset,
  resetPassword,
  validatePassword,
  createError,
  toPublicUser,
};
