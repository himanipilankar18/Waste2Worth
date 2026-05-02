import Donation from "../models/donation.js";
import Notification from "../models/notification.js";
import axios from "axios";
import fs from "fs";
import path from "path";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Helper to build publicly accessible image URLs
function buildAllImageUrls(doc, req) {
  const hostBase = `${req.protocol}://${req.get("host")}`;
  const fromPhotos = (doc.photos || []).map((p) => {
    if (!p) return null;
    if (/^https?:\/\//i.test(p)) return p;
    return `${hostBase}${p.startsWith("/") ? p : `/${p}`}`;
  });
  const fromImageUrls = (doc.imageUrls || []).slice();
  const seen = new Set();
  const merged = [];
  [...fromImageUrls, ...fromPhotos].forEach((u) => {
    if (!u) return;
    if (!seen.has(u)) {
      seen.add(u);
      merged.push(u);
    }
  });
  return merged;
}

/* ---------------------------------------------------------
   CREATE DONATION (TEXT + IMAGE SAFETY PROTECTION)
--------------------------------------------------------- */
export const createDonation = async (req, res) => {
  try {
    const { title, description, category, expiryDate, quantity, location, pickupDescription } = req.body;

    if (!title || !category || !quantity || !location) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const allowedCategories = [
      "food", "clothing", "education",
      "healthcare", "medicine", "electronics", "furniture"
    ];

    const normalizedCategory = category.toLowerCase();
    if (!allowedCategories.includes(normalizedCategory)) {
      return res.status(400).json({ message: "Invalid category" });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "At least one image is required" });
    }

    const qty = Number(quantity);
    if (isNaN(qty) || qty < 1 || qty > 1000) {
      return res.status(400).json({ message: "Quantity must be between 1 and 1000" });
    }

    // Reverse Geocoding
    let loc = { address: String(location).trim(), lat: null, lng: null };
    if (location.includes(",")) {
      const [lat, lng] = location.split(",").map(Number);
      if (!isNaN(lat) && !isNaN(lng)) {
        try {
          const { data } = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`, {
            headers: { "User-Agent": "waste2worth/1.0" },
          });
          loc = { address: data?.display_name || `${lat},${lng}`, lat, lng };
        } catch {
          loc = { address: `${lat},${lng}`, lat, lng };
        }
      }
    }

    const photos = req.files.map((f) => "/uploads/donations/" + f.filename);
    const imageUrls = photos.map((p) => `${req.protocol}://${req.get("host")}${p}`);

    /* ---------------------------------------------------------
       ✅ SAFETY CHECKS
    --------------------------------------------------------- */

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({
        model: "gemini-1.5-flash",
        generationConfig: { temperature: 0, maxOutputTokens: 3 }
      });

      // 1️⃣ HARD BLOCK (NO AI, INSTANT)
      const forbiddenKeywords = [
        "gun", "pistol", "revolver", "rifle", "shotgun", "weapon",
        "bomb", "explosive", "grenade",
        "acid", "poison", "chemical",
        "knife", "blade"
      ];

      const combined = `${title} ${description}`.toLowerCase();
      if (forbiddenKeywords.some(w => combined.includes(w))) {
        req.files.forEach((f) => fs.existsSync(f.path) && fs.unlinkSync(f.path));
        return res.status(400).json({ message: "Weapons or harmful items are not allowed." });
      }

      // 2️⃣ TEXT SAFETY CHECK
      const textPrompt = `
Return only one word: SAFE or REJECTED.

REJECT if item is:
- Any weapon (gun, pistol, rifle, knife)
- Any explosive (bomb, grenade)
- Acid or harmful chemical
- Drugs, alcohol, vapes
- Sexual or hate-related

Otherwise return SAFE.

Item:
${title} - ${description || ""}
`;

      let output = "SAFE";
      try {
        const result = await model.generateContent(textPrompt);
        output = result.response.text().trim().toUpperCase();
      } catch {}

      if (output === "REJECTED") {
        req.files.forEach((f) => fs.existsSync(f.path) && fs.unlinkSync(f.path));
        return res.status(400).json({ message: "This item cannot be accepted." });
      }

      // 3️⃣ IMAGE SAFETY CHECK (FIRST IMAGE)
      const firstImage = req.files[0];
      const buffer = fs.readFileSync(firstImage.path);
      const base64 = buffer.toString("base64");
      const mime = firstImage.mimetype;

      const imgPrompt = `
Return SAFE or REJECTED.
Reject if the image shows a weapon, bomb, knife, explosives, acid bottle or drugs.
`;

      try {
        const result = await model.generateContent([
          { text: imgPrompt },
          { inlineData: { data: base64, mimeType: mime } }
        ]);

        const imgResult = result.response.text().trim().toUpperCase();
        if (imgResult === "REJECTED") {
          req.files.forEach((f) => fs.existsSync(f.path) && fs.unlinkSync(f.path));
          return res.status(400).json({ message: "Image indicates unsafe item. Donation rejected." });
        }
      } catch {
        console.log("⚠️ Image safety check failed — allowing donation.");
      }
    }

    /* ---------------------------------------------------------
       ✅ SAVE DONATION
    --------------------------------------------------------- */
    const donation = await Donation.create({
      donor: req.user._id,
      title: title.trim(),
      description: description?.trim(),
      category: normalizedCategory,
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      quantity: qty,
      photos,
      imageUrls,
      pickupDescription: pickupDescription?.trim() || "",
      location: loc,
    });

    await donation.populate("donor", "name email");
    const response = donation.toObject({ virtuals: true });
    response.allImageUrls = buildAllImageUrls(response, req);

    res.status(201).json(response);

  } catch (err) {
    console.error("Create Donation Error:", err);
    res.status(500).json({ message: "Error creating donation" });
  }
};

/* ------------------ REMAINING FUNCTIONS UNCHANGED ------------------ */

export const getDonations = async (req, res) => {
  try {
    // Fetch all donations - no filtering by user or status
    // NGOs should see all available donations, donors see their own via /mine
    const docs = await Donation.find()
      .populate("donor", "name email")
      .populate("claimedBy", "name email organizationName")
      .sort({ createdAt: -1 });

    const formatted = docs.map((d) => {
      const obj = d.toObject({ virtuals: true });
      obj.allImageUrls = buildAllImageUrls(obj, req);
      return obj;
    });

    res.json(formatted);
  } catch (err) {
    console.error("Error fetching donations:", err);
    res.status(500).json({ message: "Error fetching donations" });
  }
};

export const getDonationById = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id)
      .populate("donor", "name email phone")
      .populate("claimedBy", "name email phone");

    if (!donation) return res.status(404).json({ message: "Donation not found" });

    const response = donation.toObject({ virtuals: true });
    response.allImageUrls = buildAllImageUrls(response, req);
    res.json(response);
  } catch {
    res.status(500).json({ message: "Error fetching donation" });
  }
};

export const getMyDonations = async (req, res) => {
  try {
    const docs = await Donation.find({ donor: req.user._id })
      .populate("donor", "name email")
      .populate("claimedBy", "name email")
      .sort({ createdAt: -1 });

    // Fetch NGOProfile for claimedBy users to get organizationName
    const NGOProfile = (await import("../models/ngoProfile.js")).default;
    const formatted = await Promise.all(docs.map(async (d) => {
      const obj = d.toObject({ virtuals: true });
      obj.allImageUrls = buildAllImageUrls(obj, req);
      // Ensure deliveryProofs and pickupProofs are included
      obj.deliveryProofs = d.deliveryProofs || [];
      obj.pickupProofs = d.pickupProofs || [];
      
      // If claimedBy exists, fetch NGOProfile to get organizationName
      if (d.claimedBy && d.claimedBy._id) {
        const ngoProfile = await NGOProfile.findOne({ user: d.claimedBy._id });
        if (ngoProfile && ngoProfile.organizationName) {
          obj.claimedBy = {
            ...obj.claimedBy,
            organizationName: ngoProfile.organizationName
          };
        }
      }
      
      return obj;
    }));

    res.json(formatted);
  } catch (err) {
    console.error("Error fetching my donations:", err);
    res.status(500).json({ message: "Error fetching donations" });
  }
};

// Get claimed donations for current NGO user
export const getClaimedDonations = async (req, res) => {
  try {
    const docs = await Donation.find({ claimedBy: req.user._id })
      .populate("donor", "name email")
      .populate("claimedBy", "name email")
      .sort({ createdAt: -1 });

    const formatted = docs.map((d) => {
      const obj = d.toObject({ virtuals: true });
      obj.allImageUrls = buildAllImageUrls(obj, req);
      return obj;
    });

    res.json(formatted);
  } catch (err) {
    console.error("Error fetching claimed donations:", err);
    res.status(500).json({ message: "Error fetching claimed donations" });
  }
};

export const updateDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ message: "Donation not found" });
    if (donation.donor.toString() !== req.user._id.toString()) return res.status(403).json({ message: "Not authorized" });

    const { title, description, category, expiryDate, quantity, location, pickupDescription } = req.body;

    if (title) donation.title = title;
    if (description) donation.description = description;
    if (category) donation.category = category.toLowerCase();
    if (expiryDate) donation.expiryDate = new Date(expiryDate);
    if (quantity) donation.quantity = Number(quantity);
    if (pickupDescription) donation.pickupDescription = pickupDescription;

    if (location && location.includes(",")) {
      const [lat, lng] = location.split(",").map(Number);
      donation.location = { address: location, lat, lng };
    }

    if (req.files?.length > 0) {
      const newPhotos = req.files.map((f) => "/uploads/donations/" + f.filename);
      donation.photos = [...donation.photos, ...newPhotos];
    }

    await donation.save();
    res.json(donation);
  } catch {
    res.status(500).json({ message: "Error updating donation" });
  }
};

export const deleteDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ message: "Donation not found" });
    if (donation.donor.toString() !== req.user._id.toString()) return res.status(403).json({ message: "Not authorized" });

    await donation.deleteOne();
    res.json({ message: "Donation deleted" });
  } catch {
    res.status(500).json({ message: "Error deleting donation" });
  }
};

export const claimDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ message: "Donation not found" });

    donation.status = "claimed";
    donation.claimedBy = req.user._id;
    donation.claimDate = new Date();
    await donation.save();

    res.json({ message: "Donation claimed", donation });
  } catch {
    res.status(500).json({ message: "Error claiming donation" });
  }
};

export const markAsPickedUp = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ message: "Donation not found" });

    const { rating, comment } = req.body; // Optional rating (1-5) and comment

    // If this is a PUT request with rating, only handle rating submission
    if (req.method === 'PUT' && rating) {
      if (donation.status !== "picked_up") {
        return res.status(400).json({ message: "Donation must be picked up before rating" });
      }

      const User = (await import("../models/user.js")).default;
      const donor = await User.findById(donation.donor);
      if (!donor) return res.status(404).json({ message: "Donor not found" });

      // Check if already reviewed this donation
      const existingReview = donor.reviews.find(r => r.donationId.toString() === donation._id.toString());
      if (existingReview) {
        return res.status(400).json({ message: "Already reviewed this donation" });
      }

      // Add new review
      donor.reviews.push({
        rating,
        comment: comment?.trim() || "",
        ngoId: req.user._id,
        donationId: donation._id,
      });

      // Recalculate average rating
      const totalRating = donor.reviews.reduce((sum, r) => sum + r.rating, 0);
      donor.averageRating = totalRating / donor.reviews.length;

      await donor.save();

      return res.json({ message: "Rating submitted successfully" });
    }

    // Handle pickup confirmation (POST request)
    if (req.files && req.files.length > 0) {
      // Store pickup proof paths
      donation.pickupProofs = req.files.map(file => `/uploads/proofs/pickups/${file.filename}`);
    }

    donation.status = "picked_up";
    await donation.save();

    // Create notification for donor
    await Notification.create({
      user: donation.donor,
      message: `Pickup confirmed for donation '${donation.title}'.`
    });

    res.json({ message: "Pickup confirmed", donation });
  } catch (err) {
    console.error("Mark as picked up error:", err);
    res.status(500).json({ message: "Error confirming pickup" });
  }
};

export const markAsDelivered = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ message: "Donation not found" });

    // Verify NGO is the one who claimed it
    if (donation.claimedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the NGO who claimed this donation can mark it as delivered" });
    }

    // Verify status must be "picked_up" before allowing delivery
    if (donation.status !== "picked_up") {
      return res.status(400).json({ message: "Donation must be in 'picked_up' status before marking as delivered" });
    }

    // Rating is mandatory when marking as delivered
    const rating = req.body.rating ? parseInt(req.body.rating) : null;
    const feedback = req.body.feedback || req.body.comment || null;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating (1-5) is required when marking as delivered" });
    }

    // Store delivery proof images if provided
    if (req.files && req.files.length > 0) {
      donation.deliveryProofs = req.files.map(file => `/uploads/proofs/deliveries/${file.filename}`);
      // Store first proof as proofOfDelivery for easy access
      donation.proofOfDelivery = donation.deliveryProofs[0];
    }

    // Save rating and feedback in donation
    donation.ngoRating = rating;
    donation.ngoFeedback = feedback?.trim() || null;
    donation.ngoRatedAt = new Date();
    donation.status = "delivered";
    donation.deliveredAt = new Date();
    await donation.save();

    // Also update donor's user profile with review
    const User = (await import("../models/user.js")).default;
    const donor = await User.findById(donation.donor);
    if (donor) {
      // Check if already reviewed this donation
      const existingReviewIndex = donor.reviews.findIndex(r => 
        r.donationId && r.donationId.toString() === donation._id.toString()
      );
      
      if (existingReviewIndex >= 0) {
        // Update existing review
        donor.reviews[existingReviewIndex] = {
          rating,
          comment: feedback?.trim() || "",
          ngoId: req.user._id,
          donationId: donation._id,
          createdAt: donor.reviews[existingReviewIndex].createdAt || new Date(),
        };
      } else {
        // Add new review
        donor.reviews.push({
          rating,
          comment: feedback?.trim() || "",
          ngoId: req.user._id,
          donationId: donation._id,
        });
      }

      // Recalculate average rating
      if (donor.reviews.length > 0) {
        const totalRating = donor.reviews.reduce((sum, r) => sum + r.rating, 0);
        donor.averageRating = totalRating / donor.reviews.length;
      }

      await donor.save();
    }

    // Create notification for donor
    await Notification.create({
      user: donation.donor,
      message: `Your donated item has been successfully delivered. Thank you for your contribution ❤️`
    });

    res.json({ message: "Delivery confirmed", donation });
  } catch (err) {
    console.error("Mark as delivered error:", err);
    res.status(500).json({ message: "Error confirming delivery" });
  }
};

export const getProofsForDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ message: "Donation not found" });
    res.json(donation);
  } catch {
    res.status(500).json({ message: "Error fetching proofs" });
  }
};
