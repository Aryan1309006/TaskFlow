const express = require("express");
const {
  patchMe,
  patchPassword,
  uploadMyAvatar,
} = require("../controllers/user.controller");
const verifyJWT = require("../middleware/auth.middelwere");
const uploadAvatar = require("../middleware/avatarUpload");

const router = express.Router();

router.patch("/me", verifyJWT, patchMe);
router.patch("/me/password", verifyJWT, patchPassword);
router.post("/me/avatar", verifyJWT, uploadAvatar, uploadMyAvatar);

module.exports = router;
