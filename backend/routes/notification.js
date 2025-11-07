import express from "express";
import Notification from "../models/notification.js";
import { authMiddleware as auth } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET /api/notifications - Get notifications for logged-in user
router.get("/", auth, async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user.id })
      .sort({ createdAt: -1 });
    res.json(notifications);
  } catch (err) {
    console.error("Error fetching notifications:", err);
    res.status(500).json({ message: "Error fetching notifications" });
  }
});

// PATCH /api/notifications/mark-read - Mark all notifications as read for logged-in user
router.patch("/mark-read", auth, async (req, res) => {
  try {
    await Notification.updateMany(
      { user: req.user.id, read: false },
      { read: true }
    );
    res.json({ message: "All notifications marked as read" });
  } catch (err) {
    console.error("Error marking notifications as read:", err);
    res.status(500).json({ message: "Error marking notifications as read" });
  }
});

export default router;
