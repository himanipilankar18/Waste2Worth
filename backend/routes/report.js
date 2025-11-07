import express from "express";
import { createReport, getAllReports, getReportsByDonor } from "../controllers/reportController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = express.Router();

// NGO-only routes
router.post("/", authMiddleware, requireRole("ngo"), createReport);

// Admin-only routes
router.get("/", authMiddleware, requireRole("admin"), getAllReports);
router.get("/donor/:donorId", authMiddleware, requireRole("admin"), getReportsByDonor);

export default router;



