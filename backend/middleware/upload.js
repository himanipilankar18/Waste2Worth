import multer from "multer";
import path from "path";
import fs from "fs";

/**
 * Ensure folders exist
 */
function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
}

/**
 * Build a multer storage that writes to a specific folder
 */
function buildStorage(targetFolder) {
  ensureDir(targetFolder);
  return multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, targetFolder);
    },
    filename: function (req, file, cb) {
      const ext = path.extname(file.originalname);
      const base = path.basename(file.originalname, ext).replace(/\s+/g, "_");
      cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}-${base}${ext}`);
    },
  });
}

/**
 * Uploaders for proofs
 */
const pickupFolder = path.join("uploads", "proofs", "pickups");
const deliveryFolder = path.join("uploads", "proofs", "deliveries");

export const uploadProofsPickup = multer({ storage: buildStorage(pickupFolder) });
export const uploadProofsDelivery = multer({ storage: buildStorage(deliveryFolder) });
