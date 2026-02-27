const mongoose = require("mongoose");

// Create and export a reusable MongoDB connection helper
async function connectDB() {
  const uri =
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/portfolioDB";

  try {
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log("✅ Connected to MongoDB");
  } catch (error) {
    console.error("❌ Failed to connect to MongoDB:", error.message);
    // Exit the process if we cannot connect – this is a critical error
    process.exit(1);
  }
}

module.exports = connectDB;

