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

/**
 * POST /register
 * Registers a new account from req.body and returns its public user object.
 * Password and account uniqueness rules are enforced by registerUser.
 */
const register = asyncHandler(async (req, res) => {
  const user = await registerUser(req.body || {});
  res.status(201).json(new ApiResponse(201, { user }, "Account created."));
});

/**
 * POST /login
 * Authenticates credentials from req.body, creates a refresh-session token,
 * stores it in the refresh cookie, and returns an access token plus public user.
 */
const login = asyncHandler(async (req, res) => {
  const user = await loginUser(req.body || {});
  const accessToken = generateToken({ _id: user._id });
  const refreshToken = await createRefreshSession(user._id);
  setRefreshCookie(res, refreshToken);

  res
    .status(200)
    .json(new ApiResponse(200, { user, accessToken }, "Signed in."));
});

/**
 * POST /refresh
 * Rotates the refresh token from the HTTP-only cookie and issues a new access
 * token. Invalid refresh sessions clear the cookie and are forwarded as errors.
 */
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

/**
 * POST /logout
 * Revokes the refresh session identified by the cookie, clears the cookie,
 * and confirms logout to the client.
 */
const logout = asyncHandler(async (req, res) => {
  await revokeRefreshSession(req.cookies?.refreshToken);
  clearRefreshCookie(res);
  res.status(200).json(new ApiResponse(200, null, "Signed out."));
});

/**
 * POST /forgot-password
 * Starts a password-reset request for req.body.email.
 * Returns the same success response for known and unknown emails to avoid
 * exposing whether an account exists.
 */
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

/**
 * POST /reset-password/:token
 * Resets the account password using the token in the route and password in
 * req.body, then revokes existing refresh sessions.
 */
const reset = asyncHandler(async (req, res) => {
  await resetPassword(req.params.token, req.body?.password);
  res
    .status(200)
    .json(
      new ApiResponse(200, null, "Password has been reset. Please sign in.")
    );
});

/**
 * GET /me
 * GET /getme
 * Returns the authenticated user's public representation from req.user.
 * Sensitive password/reset fields are removed by the auth service.
 */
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
