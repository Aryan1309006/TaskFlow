const cors = require("cors");

const normalizeOrigin = (origin) => {
  const trimmed = origin.trim().replace(/\/+$/, "");
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map(normalizeOrigin)
  .filter(Boolean);

const corsMiddleware = cors({
  origin: allowedOrigins.length <= 1 ? allowedOrigins[0] : allowedOrigins,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
});

module.exports = { cors: corsMiddleware };
