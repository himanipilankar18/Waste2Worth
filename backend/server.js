import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

// Routes
import authRoutes from "./routes/auth.js";
import donationRoutes from "./routes/donation.js";
import claimRoutes from "./routes/claim.js";
import ngoRoutes from "./routes/ngo.js";
import feedbackRoutes from "./routes/feedback.js";
import reportRoutes from "./routes/report.js";
import adminRoutes from "./routes/admin.js";
import notificationRoutes from "./routes/notification.js";
import contactRoutes from "./routes/contact.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// =========================
// 🧠 Middleware Setup
// =========================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ✅ Enable CORS for frontend (adjust origin if needed)
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Origin", "Content-Type", "Accept", "Authorization"],
}));


// =========================
// 🗂 Ensure Uploads Directory Structure Exists
// =========================
const dirsToCreate = [
  "uploads",
  "uploads/donations",
  "uploads/proofs",
  "uploads/proofs/pickups",
  "uploads/proofs/deliveries",
  "uploads/verificationDocs", // for NGO verification docs
];

dirsToCreate.forEach((dir) => {
  const fullPath = path.join(__dirname, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    console.log(`📁 Created folder: ${dir}`);
  }
});

// Serve static uploads (images accessible to frontend)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// =========================
// 🧩 MongoDB Connection
// =========================
mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/Waste2Worth", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected successfully"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// =========================
// 🚀 Routes
// =========================
app.get("/", (req, res) => {
  res.send("🌱 Waste2Worth Backend is Running Successfully!");
});

app.use("/auth", authRoutes);
app.use("/api/donations", donationRoutes);
app.use("/api/claims", claimRoutes);
app.use("/api/ngo", ngoRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/contact", contactRoutes);

// =========================
// 🌍 Serve Frontend in Production
// =========================
if (process.env.NODE_ENV === "production") {
  const frontendPath = path.join(__dirname, "../frontend/dist");
  app.use(express.static(frontendPath));

  app.get('/*splat', (req, res) => {
    res.sendFile(path.resolve(frontendPath, "index.html"));
  });
}

// =========================
// 🏁 Start Server
// =========================
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});
