const express = require("express");
const cors = require("cors");
const connectDB = require("./db");
const contactRoutes = require("./contactRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Global middleware
app.use(cors());
app.use(express.json());

// Mount API routes under /api
app.use("/api", contactRoutes);

// Simple health check route
app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Portfolio API is running" });
});

// Global error handler (fallback)
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    success: false,
    error: "Unexpected server error. Please try again later.",
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server listening on http://localhost:${PORT}`);
});

