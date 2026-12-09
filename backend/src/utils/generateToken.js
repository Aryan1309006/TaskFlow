const jwt = require("jsonwebtoken");

const generateToken = (payload) => {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new TypeError("Token payload must be an object.");
  }

  const secret = process.env.JWT_SECRET || process.env.ACCESS_TOKEN_SECRET;
  if (!secret || /replace/i.test(secret)) {
    throw new Error(
      "Set JWT_SECRET to a strong, private value before generating tokens."
    );
  }

  return jwt.sign(payload, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || "15m",
  });
};

module.exports = generateToken;
