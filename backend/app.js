const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const { cors } = require("./src/config/cors");
const helmet = require("helmet");
const rateLimiter = require("express-rate-limit");
app.use(cors);
const limiter = rateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  message: "Too many requests.",
});

app.use(cookieParser());
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "https://res.cloudinary.com"],
      },
    },
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use("/api/auth", limiter, require("./src/routes/auth.routes"));
app.use("/api/users", require("./src/routes/user.routes"));
app.use("/api/workspaces", require("./src/routes/workplace.routes"));
app.use("/api/workspaces", require("./src/routes/workspaceProjects.routes"));
app.use("/api/projects", require("./src/routes/projects.routes"));
app.use("/api", require("./src/routes/task.route"));
app.use("/api", require("./src/routes/activity.route"));
app.use("/api/notifications", require("./src/routes/notification.route"));
app.use("/api/analytics", require("./src/routes/analytics.route"));

app.use("/api/invitations", require("./src/routes/invitations.routes"));
app.get("/health", require("./src/controllers/health.controller").getHealth);
app.use(require("./src/utils/errorHandler"));

module.exports = app;
