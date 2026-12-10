const express = require("express");
const {
  register,
  login,
  refresh,
  logout,
  forgotPassword,
  reset,
  getMe,
} = require("../controllers/auth.controller");
const verifyJWT = require("../middleware/auth.middelwere");

const router = express.Router();

// Public account registration and login routes.
router.post("/register", register);
router.post("/login", login);

// Public token/session routes; logout is protected because it must identify the cookie session.
router.post("/refresh", refresh);
router.post("/logout", verifyJWT, logout);

// Public password-recovery routes; the reset route receives a one-hour reset token.
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", reset);

// Authenticated current-user aliases; both return req.user through getMe.
router.get("/me", verifyJWT, getMe);
router.get("/getme", verifyJWT, getMe);

module.exports = router;
