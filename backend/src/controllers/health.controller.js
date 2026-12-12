const mongoose = require("mongoose");
const ApiResponse = require("../utils/apiResponse");

const getHealth = (req, res) => {
  const isDatabaseConnected = mongoose.connection.readyState === 1;
  const statusCode = isDatabaseConnected ? 200 : 503;
  const status = isDatabaseConnected ? "ok" : "unavailable";
  res.status(statusCode).json(
    new ApiResponse(
      statusCode,
      {
        status,
        database: isDatabaseConnected ? "connected" : "disconnected",
      },
      "API health"
    )
  );
};

module.exports = { getHealth };
