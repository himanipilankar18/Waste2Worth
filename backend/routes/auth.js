// routes/auth.js
import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { registerUser, loginUser, logoutUser } from "../controllers/authController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Ensure upload directory exists
const uploadDir = path.join("uploads", "verificationDocs");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// 🗂 Multer storage for uploaded verification documents
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// REGISTER USER / NGO
router.post("/register", upload.single("verificationDoc"), registerUser);

// LOGIN USER / NGO / ADMIN
router.post("/login", loginUser);

// GET CURRENT LOGGED-IN USER
router.get("/me", authMiddleware, async (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Not logged in" });

  // Handle admin user
  if (req.user.id === "admin" || req.user._id === "admin") {
    return res.json({
      user: {
        id: "admin",
        name: "Admin",
        email: "admin@gmail.com",
        role: "admin",
        isVerified: true,
        verificationDoc: null,
      }
    });
  }

  res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      isVerified: req.user.isVerified || false,
      verificationDoc: req.user.verificationDoc || null,
    }
  });
});

// GET USER PROFILE WITH REVIEWS
router.get("/profile", authMiddleware, async (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Not logged in" });

  const User = (await import("../models/user.js")).default;
  const user = await User.findById(req.user._id).select("-password");

  if (!user) return res.status(404).json({ message: "User not found" });

  res.json({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isVerified: user.isVerified || false,
    verificationDoc: user.verificationDoc || null,
    reviews: user.reviews || [],
    averageRating: user.averageRating || 0,
  });
});

// LOGOUT
router.post("/logout", logoutUser);

export default router;
