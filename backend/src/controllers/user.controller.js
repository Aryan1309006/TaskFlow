const { Readable } = require("stream");
const ApiResponse = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { clearRefreshCookie } = require("../utils/authCookies");
const { updateProfile, changePassword } = require("../services/user.service");
const { cloudinary, isCloudinaryConfigured } = require("../config/cloudinary");
const { createError } = require("../services/auth.service");

/**
 * PATCH /me
 * Updates allowed profile fields (name and/or avatar) for req.user.
 * The user service validates the payload and returns a public user object.
 */
const patchMe = asyncHandler(async (req, res) => {
  const user = await updateProfile(req.user._id, req.body || {});
  res.status(200).json(new ApiResponse(200, { user }, "Profile updated."));
});

/**
 * PATCH /me/password
 * Changes the authenticated user's password using req.body credentials.
 * Existing refresh sessions are revoked and the refresh cookie is cleared.
 */
const patchPassword = asyncHandler(async (req, res) => {
  const user = await changePassword(req.user._id, req.body || {});
  clearRefreshCookie(res);
  res
    .status(200)
    .json(
      new ApiResponse(200, { user }, "Password updated. Please sign in again.")
    );
});

/**
 * POST /me/avatar
 * Requires Cloudinary configuration and one uploaded image in req.file.
 * Streams the image to Cloudinary, then saves the returned secure URL as avatar.
 * Failures are reported through the API error middleware.
 */
const uploadMyAvatar = asyncHandler(async (req, res) => {
  if (!isCloudinaryConfigured) {
    throw createError(503, "Avatar uploads are not configured.");
  }
  if (!req.file) {
    throw createError(400, "Choose an avatar image to upload.");
  }

  const uploadedAsset = await new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "taskflow/avatars",
        resource_type: "image",
        transformation: [
          { width: 512, height: 512, crop: "fill", gravity: "face" },
        ],
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else if (!result || !result.secure_url) {
          reject(new Error("Cloudinary did not return an avatar URL."));
        } else {
          resolve(result);
        }
      }
    );
    Readable.from([req.file.buffer]).pipe(uploadStream);
  });

  const user = await updateProfile(req.user._id, {
    avatar: uploadedAsset.secure_url,
  });
  res.status(200).json(new ApiResponse(200, { user }, "Avatar uploaded."));
});

module.exports = { patchMe, patchPassword, uploadMyAvatar };
