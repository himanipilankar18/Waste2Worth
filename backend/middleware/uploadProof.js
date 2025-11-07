import multer from "multer";
import path from "path";

// Storage setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = req.params.type === "pickup" ? "pickups" : "deliveries";
    cb(null, `uploads/proofs/${folder}/`);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

export const uploadProof = multer({ storage });
