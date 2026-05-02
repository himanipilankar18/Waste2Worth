import express from "express";
import { createContactMessage, getAllContactMessages } from "../controllers/contactController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Create contact message (public)
router.post("/", createContactMessage);

// Get all contact messages (admin only)
router.get("/", authMiddleware, requireRole("admin"), getAllContactMessages);

export default router;

