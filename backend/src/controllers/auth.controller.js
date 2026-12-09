const ApiResponse = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const generateToken = require("../utils/generateToken");
const {
  setRefreshCookie,
  clearRefreshCookie,
} = require("../utils/authCookies");
const {
  registerUser,
  loginUser,
  createRefreshSession,
  rotateRefreshSession,
  revokeRefreshSession,
  requestPasswordReset,
  resetPassword,
  toPublicUser,
} = require("../services/auth.service");

const register = asyncHandler(async (req, res) => {
  const user = await registerUser(req.body || {});
  res.status(201).json(new ApiResponse(201, { user }, "Account created."));
});

const login = asyncHandler(async (req, res) => {
  const user = await loginUser(req.body || {});
  const accessToken = generateToken({ _id: user._id });
  const refreshToken = await createRefreshSession(user._id);
  setRefreshCookie(res, refreshToken);

  res
    .status(200)
    .json(new ApiResponse(200, { user, accessToken }, "Signed in."));
});

const refresh = asyncHandler(async (req, res) => {
  let session;
  try {
    session = await rotateRefreshSession(req.cookies?.refreshToken);
  } catch (error) {
    if (error.statusCode === 401) {
      clearRefreshCookie(res);
    }
    throw error;
  }

  const accessToken = generateToken({ _id: session.user._id });
  setRefreshCookie(res, session.refreshToken);
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { user: session.user, accessToken },
        "Session refreshed."
      )
    );
});

const logout = asyncHandler(async (req, res) => {
  await revokeRefreshSession(req.cookies?.refreshToken);
  clearRefreshCookie(res);
  res.status(200).json(new ApiResponse(200, null, "Signed out."));
});

const forgotPassword = asyncHandler(async (req, res) => {
  await requestPasswordReset(req.body || {});
  res
    .status(202)
    .json(
      new ApiResponse(
        202,
        null,
        "If an account exists for that email, a reset link has been sent."
      )
    );
});

const reset = asyncHandler(async (req, res) => {
  await resetPassword(req.params.token, req.body?.password);
  res
    .status(200)
    .json(
      new ApiResponse(200, null, "Password has been reset. Please sign in.")
    );
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json(new ApiResponse(200, { user: toPublicUser(req.user) }));
});

module.exports = {
  register,
  login,
  refresh,
  logout,
  forgotPassword,
  reset,
  getMe,
};
