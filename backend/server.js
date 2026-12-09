const dotenv = require("dotenv");
dotenv.config();
const app = require("./app");

const connectToDB = require("./src/config/db");
const PORT = process.env.PORT || 5000;
const startServer = async () => {
  try {
    await connectToDB();
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.log("Server Connection Error:", error.message);
    process.exit(1);
  }
};

startServer();
