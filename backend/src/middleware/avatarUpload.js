const multer = require("multer");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      const error = new Error("Avatar must be a JPEG, PNG, or WebP image.");
      error.statusCode = 400;
      return callback(error);
    }
    callback(null, true);
  },
}).single("avatar");

const uploadAvatar = (req, res, next) => {
  upload(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      error.statusCode = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    }
    next(error);
  });
};

module.exports = uploadAvatar;
