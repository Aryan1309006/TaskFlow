const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const asyncHandler = require("../utils/asyncHandler");

const createUnauthorizedError = () => {
  const error = new Error("Unauthorized request.");
  error.statusCode = 401;
  return error;
};

const getAuthenticatedUser = async (token) => {
  const secret = process.env.JWT_SECRET || process.env.ACCESS_TOKEN_SECRET;
  if (!secret) {
    throw new Error("Set JWT_SECRET before verifying access tokens.");
  }

  let decodedToken;
  try {
    decodedToken = jwt.verify(token, secret);
  } catch {
    throw createUnauthorizedError();
  }

  if (
    !decodedToken ||
    typeof decodedToken !== "object" ||
    typeof decodedToken._id !== "string" ||
    !Number.isInteger(decodedToken.iat)
  ) {
    throw createUnauthorizedError();
  }

  const user = await User.findById(decodedToken._id).select(
    "+passwordChangedAt"
  );
  if (!user) {
    throw createUnauthorizedError();
  }
  if (
    user.passwordChangedAt &&
    decodedToken.iat < Math.floor(user.passwordChangedAt.getTime() / 1000)
  ) {
    throw createUnauthorizedError();
  }

  return user;
};

const getRequestToken = (req) =>
  req.cookies?.accessToken ||
  req.header("Authorization")?.replace(/^Bearer\s+/i, "");

const verifyJWT = asyncHandler(async (req, res, next) => {
  const token = getRequestToken(req);
  if (!token) {
    throw createUnauthorizedError();
  }

  req.user = await getAuthenticatedUser(token);
  next();
});

const verifyOptionalJWT = asyncHandler(async (req, res, next) => {
  const token = getRequestToken(req);
  req.user = token ? await getAuthenticatedUser(token) : null;
  next();
});

module.exports = verifyJWT;
module.exports.verifyOptionalJWT = verifyOptionalJWT;
