const cors = require("cors");

const corsMiddleware = cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
});

module.exports = { cors: corsMiddleware };
