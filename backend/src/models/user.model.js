const mongoose = require("mongoose");

const userSchem = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is Require"],
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      lowercase: true,
      required: true,
      unique: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    passwordhash: {
      type: String,
      minlength: 5,
      required: true,
    },
    avatar: {
      type: String,
      default: "",
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchem);
