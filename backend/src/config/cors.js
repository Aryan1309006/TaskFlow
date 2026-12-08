const cors=require("cors")

const cors=cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
    methods: ["GET", "POSE", "PUT", "PATCH", "DELETE"],
  })

  module.exports={cors}