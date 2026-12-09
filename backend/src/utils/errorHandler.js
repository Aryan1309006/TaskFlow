const ApiError = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const error =
    err && typeof err === "object"
      ? err
      : new Error(typeof err === "string" ? err : "Internal Server Error");
  const statusCode =
    Number.isInteger(error.statusCode) &&
    error.statusCode >= 400 &&
    error.statusCode <= 599
      ? error.statusCode
      : 500;
  const isProduction = process.env.NODE_ENV === "production";
  const message =
    statusCode === 500 && isProduction
      ? "Internal Server Error"
      : typeof error.message === "string" && error.message.length > 0
        ? error.message
        : "Internal Server Error";

  res.status(statusCode).json({
    statusCode,
    success: false,
    message,
    data: null,
    errors: Array.isArray(error.errors) ? error.errors : null,
  });
};

module.exports = ApiError;
