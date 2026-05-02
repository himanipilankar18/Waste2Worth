import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import {
  createDonation,
  getDonations,
  getDonationById,
  getMyDonations,
  getClaimedDonations,
  updateDonation,
  deleteDonation,
  claimDonation,
  markAsPickedUp,
  markAsDelivered,
  getProofsForDonation,
} from "../controllers/donationController.js";
import { authMiddleware, optionalAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

/* -------------------------- Multer: donations -------------------------- */
const donationStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/donations";
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname)),
});
const uploadDonations = multer({ storage: donationStorage });

/* ---------------------------- Multer: proofs --------------------------- */
const pickupProofStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/proofs/pickups";
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname)),
});
const uploadPickupProofs = multer({ storage: pickupProofStorage });

const deliveryProofStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/proofs/deliveries";
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname)),
});
const uploadDeliveryProofs = multer({ storage: deliveryProofStorage });

/* -------------------------------- Routes ------------------------------- */
// Create donation
router.post("/", authMiddleware, uploadDonations.array("photos", 5), createDonation);

// Read donations
router.get("/", getDonations);
router.get("/mine", authMiddleware, getMyDonations);
router.get("/claimed", authMiddleware, getClaimedDonations);
router.get("/:id", optionalAuth, getDonationById);

// Update / delete
router.put("/:id", authMiddleware, uploadDonations.array("photos", 5), updateDonation);
router.delete("/:id", authMiddleware, deleteDonation);

// ✅ NEW: claim by NGO
router.post("/:id/claim", authMiddleware, claimDonation);

// ✅ NEW: upload pickup proofs (status -> picked_up)
router.post(
  "/:id/pickup-proof",
  authMiddleware,
  uploadPickupProofs.array("proofs", 6),
  markAsPickedUp
);

// ✅ NEW: submit rating for pickup
router.put("/:id/pickup", authMiddleware, markAsPickedUp);

// ✅ NEW: upload delivery proofs (status -> delivered)
router.post(
  "/:id/delivery-proof",
  authMiddleware,
  uploadDeliveryProofs.array("proofs", 6),
  markAsDelivered
);

// ✅ NEW: get proofs for donor/ngo
router.get("/:id/proofs", authMiddleware, getProofsForDonation);

export default router;
