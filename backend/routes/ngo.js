// backend/routes/ngo.js
import express from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { authMiddleware } from "../middleware/authMiddleware.js";
import ngoController from "../controllers/ngoController.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Multer for NGO doc uploads
const docsDir = path.join(process.cwd(), "uploads", "ngo_docs");
import fs from "fs";
if (!fs.existsSync(docsDir)) fs.mkdirSync(docsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, docsDir),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// Create or update profile (NGO only)
router.post("/profile", authMiddleware, ngoController.createOrUpdateProfile);

// Get profile for logged-in NGO
router.get("/profile", authMiddleware, ngoController.getProfile);

// Upload verification docs (multer)
router.post("/profile/upload-docs", authMiddleware, upload.array("docs", 6), ngoController.uploadDocuments);

// Nearby donations for NGO (uses JS filtering) — accessible to authenticated NGO
router.get("/profile/nearby", authMiddleware, ngoController.getNearbyDonations);

// Claim donation
router.post("/claim/:donationId", authMiddleware, ngoController.claimDonation);

// Get NGO claims / history
router.get("/claims", authMiddleware, ngoController.getClaimsForNGO);

// Admin-only (optional) update claim status: you'd protect this with admin middleware in future
router.put("/claims/:claimId", authMiddleware, ngoController.updateClaimStatus);

// Public: search ngos
router.get("/", ngoController.searchNGOs);

export default router;
