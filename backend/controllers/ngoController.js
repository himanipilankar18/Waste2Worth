// backend/controllers/ngoController.js
import NGOProfile from "../models/ngoProfile.js";
import User from "../models/user.js";
import Donation from "../models/donation.js";
import Claim from "../models/claim.js";
import Notification from "../models/notification.js";
import path from "path";
import fs from "fs";

/**
 * Helper: compute distance (km) between two lat/lng points using Haversine
 */
const distanceKm = (lat1, lon1, lat2, lon2) => {
  if ([lat1, lon1, lat2, lon2].some((v) => v === null || v === undefined)) return Infinity;
  const toRad = (v) => (v * Math.PI) / 180;
  const R = 6371; // earth km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Create or update NGO profile
export const createOrUpdateProfile = async (req, res) => {
  try {
    if (req.user.role !== "ngo") {
      return res.status(403).json({ message: "Only NGOs can create/update profiles" });
    }

    const uid = req.user.id;
    const payload = req.body || {};

    let profile = await NGOProfile.findOne({ user: uid });
    if (profile) {
      // update allowed fields only
      const allowed = [
        "organizationName",
        "description",
        "website",
        "phone",
        "address",
        "preferredCategories",
        "maxPickupDistance",
        "operatingHours",
        "maxDailyPickups",
        "preferredPickupTimes",
        "contactPreferences",
        "additionalDocs",
        "isActive",
        "autoClaimEnabled",
      ];
      allowed.forEach((k) => {
        if (payload[k] !== undefined) profile[k] = payload[k];
      });
      await profile.save();
    } else {
      profile = await NGOProfile.create({
        user: uid,
        ...payload,
      });
    }
    await profile.populate("user", "name email role isVerified");
    return res.json(profile);
  } catch (err) {
    console.error("NGO profile create/update error:", err);
    return res.status(500).json({ message: "Error creating/updating profile" });
  }
};

// Get NGO profile for logged in NGO
export const getProfile = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });
    const uid = req.user._id;
    const profile = await NGOProfile.findOne({ user: uid }).populate("user", "name email role isVerified verificationDoc");
    if (!profile) {
      // If no profile exists, return user data
      return res.json({
        user: {
          name: req.user.name,
          email: req.user.email,
          role: req.user.role,
          isVerified: req.user.isVerified,
          verificationDoc: req.user.verificationDoc
        },
        organizationName: req.user.name,
        verificationStatus: req.user.isVerified ? 'verified' : 'pending'
      });
    }
    return res.json(profile);
  } catch (err) {
    console.error("Get NGO profile error:", err);
    return res.status(500).json({ message: "Error fetching profile" });
  }
};

// Upload verification documents (multer middleware will populate req.files)
export const uploadDocuments = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });
    const uid = req.user.id;
    let profile = await NGOProfile.findOne({ user: uid });
    if (!profile) {
      // create minimal profile record if none exists
      profile = await NGOProfile.create({ user: uid, organizationName: req.body.organizationName || "Unnamed NGO" });
    }

    // Save uploaded docs paths
    const uploadedFiles = (req.files || []).map((f) => {
      // store relative path for frontend usage
      return `/uploads/ngo_docs/${f.filename}`;
    });

    // append to additionalDocs array
    profile.additionalDocs = profile.additionalDocs || [];
    uploadedFiles.forEach((u) => profile.additionalDocs.push({ name: path.basename(u), url: u }));
    // When documents uploaded, mark verified false and set isActive true (admin verifies later)
    profile.isActive = profile.isActive ?? true;
    profile.user = profile.user || uid;
    // Save
    await profile.save();

    await profile.populate("user", "name email role isVerified");
    res.json({ message: "Documents uploaded", profile });
  } catch (err) {
    console.error("Upload NGO docs error:", err);
    res.status(500).json({ message: "Error uploading documents" });
  }
};

// Search NGOs (already had; keep for completeness)
export const searchNGOs = async (req, res) => {
  try {
    const { category, location, maxDistance = 50, page = 1, limit = 10 } = req.query;
    let q = { isActive: true };
    if (category) q.preferredCategories = { $in: [category.toLowerCase()] };

    // Basic location filtering: if location provided use coordinates filter in JS
    let lat = null, lng = null;
    if (location && location.includes(",")) {
      const parts = location.split(",").map(Number);
      if (!isNaN(parts[0]) && !isNaN(parts[1])) {
        lat = parts[0];
        lng = parts[1];
      }
    }

    const profiles = await NGOProfile.find(q).populate("user", "name email isVerified").lean();
    let filtered = profiles;
    if (lat !== null && lng !== null) {
      filtered = profiles.filter((p) => {
        const co = p.address?.coordinates || p.address?.coordinates || {};
        const plat = co?.lat ?? null;
        const plng = co?.lng ?? null;
        const d = distanceKm(lat, lng, plat, plng);
        return d <= Number(maxDistance);
      });
    }

    const total = filtered.length;
    const pageNum = Number(page) || 1;
    const perPage = Number(limit) || 10;
    const paginated = filtered.slice((pageNum - 1) * perPage, pageNum * perPage);

    res.json({ ngos: paginated, totalPages: Math.ceil(total / perPage), currentPage: pageNum, total });
  } catch (err) {
    console.error("Search NGOs error:", err);
    res.status(500).json({ message: "Error searching NGOs" });
  }
};

// Get nearby donations for logged-in NGO (JS distance filter)
export const getNearbyDonations = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });

    const userId = req.user.id;
    const maxDistance = Number(req.query.maxDistance || 50); // km
    const category = req.query.category ? req.query.category.toLowerCase() : null;
    const urgency = req.query.urgency ? req.query.urgency.toLowerCase() : null;

    const profile = await NGOProfile.findOne({ user: userId }).lean();
    if (!profile) return res.status(404).json({ message: "NGO profile not found" });

    const ngoLat = profile.address?.coordinates?.lat ?? null;
    const ngoLng = profile.address?.coordinates?.lng ?? null;
    if (ngoLat === null || ngoLng === null) {
      return res.status(400).json({ message: "NGO location coordinates not set in profile" });
    }

    // Fetch available donations (we'll filter in JS by distance)
    let donations = await Donation.find({ status: "available" }).populate("donor", "name email").lean();

    // Optional filters
    if (category) donations = donations.filter((d) => String(d.category).toLowerCase() === category);
    if (urgency) donations = donations.filter((d) => (d.isUrgent ? d.isUrgent.toString().toLowerCase() === urgency : false));

    // Map donations with computed distance
    const donationsWithDist = donations.map((d) => {
      const lat = d.location?.lat ?? null;
      const lng = d.location?.lng ?? null;
      const dist = distanceKm(ngoLat, ngoLng, lat, lng);
      return { ...d, _distanceKm: dist };
    });

    // Filter by max distance and sort by distance & createdAt
    const nearby = donationsWithDist
      .filter((d) => d._distanceKm !== Infinity && d._distanceKm <= maxDistance)
      .sort((a, b) => a._distanceKm - b._distanceKm || new Date(b.createdAt) - new Date(a.createdAt));

    // Limit results for safety
    res.json(nearby.slice(0, 50));
  } catch (err) {
    console.error("Get nearby donations error:", err);
    res.status(500).json({ message: "Error fetching nearby donations" });
  }
};

// Claim a donation (NGO requests claim)
export const claimDonation = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });

    // Only NGO accounts can claim
    if (req.user.role !== "ngo") {
      return res.status(403).json({ message: "Only NGO accounts can claim donations" });
    }

    const donationId = req.params.donationId;
    const donation = await Donation.findById(donationId);
    if (!donation) return res.status(404).json({ message: "Donation not found" });
    if (donation.status !== "available") return res.status(400).json({ message: "Donation not available" });

    // Find NGO profile
    const profile = await NGOProfile.findOne({ user: req.user.id });
    if (!profile) return res.status(404).json({ message: "NGO profile not found" });

    // If NGO not verified, disallow claim
    if (!req.user.isVerified) {
      return res.status(403).json({ message: "NGO not verified - you cannot claim donations yet" });
    }

    // Create claim
    const claim = await Claim.create({
      donation: donation._id,
      ngo: profile._id,
      notes: req.body.notes || "",
      status: "requested",
    });

    // mark donation as claimed (simple flow; admin/owner can confirm)
    donation.status = "claimed";
    await donation.save();

    // Create notification for donor
    const ngoName = profile.organizationName || req.user.name;
    await Notification.create({
      user: donation.donor,
      message: `Your donation '${donation.title}' was claimed by ${ngoName}.`
    });

    await claim.populate([{ path: "donation" }, { path: "ngo", populate: { path: "user", select: "name email" } }]);

    return res.status(201).json({ message: "Claim created", claim });
  } catch (err) {
    console.error("Claim donation error:", err);
    res.status(500).json({ message: "Error creating claim" });
  }
};

// Get claims for logged-in NGO (their claimed items & history)
export const getClaimsForNGO = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });
    if (req.user.role !== "ngo") return res.status(403).json({ message: "Only NGOs can access claims" });

    const profile = await NGOProfile.findOne({ user: req.user.id });
    if (!profile) return res.status(404).json({ message: "NGO profile not found" });

    const claims = await Claim.find({ ngo: profile._id })
      .populate({ path: "donation", populate: { path: "donor", select: "name email" } })
      .sort({ createdAt: -1 });

    res.json({ claims });
  } catch (err) {
    console.error("Get NGO claims error:", err);
    res.status(500).json({ message: "Error fetching claims" });
  }
};

// Admin helper: change claim status (optional route, protect for admin)
export const updateClaimStatus = async (req, res) => {
  try {
    const { claimId } = req.params;
    const { status } = req.body;
    const allowed = ["requested", "approved", "picked_up", "received", "rejected"];
    if (!allowed.includes(status)) return res.status(400).json({ message: "Invalid status" });

    const claim = await Claim.findById(claimId).populate("donation");
    if (!claim) return res.status(404).json({ message: "Claim not found" });

    // Update donation status depending on claim status
    claim.status = status;
    await claim.save();

    if (claim.donation) {
      if (status === "approved" || status === "picked_up") claim.donation.status = "picked_up";
      if (status === "received") claim.donation.status = "delivered";
      if (status === "rejected") claim.donation.status = "available";
      await claim.donation.save();
    }

    res.json({ message: "Claim updated", claim });
  } catch (err) {
    console.error("Update claim status error:", err);
    res.status(500).json({ message: "Error updating claim" });
  }
};

export default {
  createOrUpdateProfile,
  getProfile,
  uploadDocuments,
  searchNGOs,
  getNearbyDonations,
  claimDonation,
  getClaimsForNGO,
  updateClaimStatus,
};





