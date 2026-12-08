const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const cors = require("cors");
const helmet = require("helmet");
const rateLimiter = require("express-rate-limit");
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
    methods: ["GET", "POSE", "PUT", "PATCH", "DELETE"],
  }),
);
const limiter = rateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  message: "Too many requists",
});

app.use(cookieParser());
app.use(
  helmet({
    contentSecurityPolicy: {
      directves: {
        defaultSec: ["'self'"],
        scriptSrc: ["'self'"],
      },
    },
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

module.exports = app;
