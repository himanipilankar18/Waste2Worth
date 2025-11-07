import express from "express";
import { createFeedback, getFeedbackByDonation } from "../controllers/feedbackController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = express.Router();

// NGO-only routes
router.post("/", authMiddleware, requireRole("ngo"), createFeedback);
router.get("/donation/:donationId", getFeedbackByDonation);

export default router;



