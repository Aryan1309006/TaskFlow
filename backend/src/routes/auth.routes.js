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

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", verifyJWT, logout);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", reset);
router.get("/me", verifyJWT, getMe);
router.get("/getme", verifyJWT, getMe);

module.exports = router;
