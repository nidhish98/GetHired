/*
 * server.js
 * ----------
 * Entry point for the GetHired backend.
 * 
 * Flow:
 *   1. Load environment variables via dotenv.
 *   2. Connect to MongoDB via Mongoose.
 *   3. Initialize Express with JSON parsing and CORS.
 *   4. Mount auth and resume route handlers.
 *   5. Start listening on the configured port.
 */

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/auth.routes");
const resumeRoutes = require("./routes/resume.routes");
const aiRoutes = require("./routes/ai.routes");

const app = express();

// ---------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------
const allowedOrigins = (process.env.ALLOWED_ORIGIN || "http://localhost:5173").split(",").filter(Boolean);
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.some((o) => origin.startsWith(o)) || origin.includes("vercel.app")) {
      cb(null, true);
    } else {
      cb(new Error(`Origin ${origin} not allowed by CORS`));
    }
  },
}));
app.use(express.json());

// ---------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------
app.use("/api/auth", authRoutes);
app.use("/api/resumes", resumeRoutes);
app.use("/api/ai", aiRoutes);

// ---------------------------------------------------------------------
// Health check
// ---------------------------------------------------------------------
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

// ---------------------------------------------------------------------
// Database connection & server start
// ---------------------------------------------------------------------
const PORT = process.env.PORT;

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });
