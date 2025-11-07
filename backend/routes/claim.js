import express from "express";
import {
  createClaim,
  getMyClaims,
  getClaimById,
  updateClaimStatus,
  updateClaim,
  cancelClaim,
  getClaimStats
} from "../controllers/claimController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Create a claim (NGO only)
router.post("/", authMiddleware, requireRole("ngo"), createClaim);

// Get my claims (NGO only)
router.get("/", authMiddleware, requireRole("ngo"), getMyClaims);

// Get claim by ID
router.get("/:id", authMiddleware, getClaimById);

// Update claim status (for donors)
router.put("/:id/status", authMiddleware, updateClaimStatus);

// Update claim details (for NGOs)
router.put("/:id", authMiddleware, requireRole("ngo"), updateClaim);

// Cancel claim
router.delete("/:id", authMiddleware, cancelClaim);

// Get claim statistics (NGO only)
router.get("/stats", authMiddleware, requireRole("ngo"), getClaimStats);

export default router;
