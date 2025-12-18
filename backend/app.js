import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import nodemailer from "nodemailer";

// Import database initialization
import { initDb, getDb } from "./models/database.js";

// Import routes
import authRoutes from "./routes/authRoutes.js";
import counsellorRoutes from "./routes/counsellorRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import lecturerRoutes from "./routes/lecturerRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import resourceRoutes from "./routes/resourceRoutes.js";
import studyMaterialRoutes from "./routes/studyMaterialRoutes.js";
import approvalRoutes from "./routes/approvalRoutes.js";

dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors({ origin: process.env.FRONTEND_ORIGIN }));
// Email configuration for notifications
let transporter;
try {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
} catch (err) {
  console.log("Email configuration not available:", err.message);
}

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/counsellor", counsellorRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/lecturer", lecturerRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api", appointmentRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/study-materials", studyMaterialRoutes);
app.use("/api/approvals", approvalRoutes);

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

export { app, initDb };
