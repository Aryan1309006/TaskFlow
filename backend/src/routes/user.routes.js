const express = require("express");
const {
  patchMe,
  patchPassword,
  uploadMyAvatar,
} = require("../controllers/user.controller");
const verifyJWT = require("../middleware/auth.middelwere");
const uploadAvatar = require("../middleware/avatarUpload");

const router = express.Router();

// Authenticated profile update.
router.patch("/me", verifyJWT, patchMe);

// Authenticated password change: revokes existing refresh sessions in the controller/service flow.
router.patch("/me/password", verifyJWT, patchPassword);

// Authenticated avatar upload: verifies JWT, parses one image, then uploads it to Cloudinary.
router.post("/me/avatar", verifyJWT, uploadAvatar, uploadMyAvatar);

module.exports = router;
