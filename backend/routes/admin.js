import express from "express";
import {
  getDashboardStats,
  getPendingNGOs,
  approveNGO,
  rejectNGO,
  getAllDonations,
  getAllClaims,
  approveDonorDisable,
  rejectDonorDisable,
  disableDonor,
  ignoreReport
} from "../controllers/adminController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";
import { getAllReports } from "../controllers/reportController.js";

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authMiddleware);
router.use(requireRole("admin"));

// Dashboard
router.get("/dashboard", getDashboardStats);

// NGO management
router.get("/ngos/pending", getPendingNGOs);
router.post("/ngos/:id/approve", approveNGO);
router.post("/ngos/:id/reject", rejectNGO);

// Donations
router.get("/donations", getAllDonations);

// Claims
router.get("/claims", getAllClaims);

// Reports
router.get("/reports", getAllReports);

// Donor disable requests
router.post("/donor-disable/:donorId/approve", approveDonorDisable);
router.post("/donor-disable/:donorId/reject", rejectDonorDisable);

// Report management
router.post("/reports/:reportId/ignore", ignoreReport);
router.post("/donors/:donorId/disable", disableDonor);

export default router;



