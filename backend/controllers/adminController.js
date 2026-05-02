import User from "../models/user.js";
import Donation from "../models/donation.js";
import Claim from "../models/claim.js";
import Report from "../models/report.js";
import DonorDisableRequest from "../models/donorDisableRequest.js";

// Get dashboard statistics
export const getDashboardStats = async (req, res) => {
  try {
    const totalDonations = await Donation.countDocuments();
    const claimedDonations = await Claim.countDocuments();
    const unclaimedDonations = totalDonations - claimedDonations;

    const donorActivity = await User.aggregate([
      { $match: { role: "donor" } },
      {
        $lookup: {
          from: "donations",
          localField: "_id",
          foreignField: "donor",
          as: "donations"
        }
      },
      {
        $project: {
          name: 1,
          donationCount: { $size: "$donations" }
        }
      },
      { $sort: { donationCount: -1 } },
      { $limit: 5 }
    ]);

    const ngoActivity = await User.aggregate([
      { $match: { role: "ngo" } },
      {
        $lookup: {
          from: "claims",
          localField: "_id",
          foreignField: "ngo",
          as: "claims"
        }
      },
      {
        $project: {
          name: 1,
          claimCount: { $size: "$claims" }
        }
      },
      { $sort: { claimCount: -1 } },
      { $limit: 5 }
    ]);

    const monthlyTrends = await Donation.aggregate([
      {
        $group: {
          _id: { $month: "$createdAt" },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    const categoryDistribution = await Donation.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      donationStats: {
        total: totalDonations,
        claimed: claimedDonations,
        unclaimed: unclaimedDonations
      },
      donorActivity,
      ngoActivity,
      trends: {
        monthly: monthlyTrends.map(item => ({
          month: item._id,
          donations: item.count
        })),
        categoryDistribution: categoryDistribution.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {})
      }
    });
  } catch (err) {
    console.error("Error fetching dashboard stats:", err);
    res.status(500).json({ message: "Failed to fetch dashboard stats" });
  }
};

// Get pending NGOs
export const getPendingNGOs = async (req, res) => {
  try {
    const ngos = await User.find({ role: "ngo", isVerified: false })
      .select("name email isVerified verificationDoc createdAt")
      .sort({ createdAt: -1 });

    // Add full URL for verificationDoc
    const API_BASE_URL = process.env.BACKEND_URL || 'http://localhost:8080';
    const ngosWithUrls = ngos.map(ngo => ({
      id: ngo._id,
      _id: ngo._id,
      name: ngo.name,
      email: ngo.email,
      isVerified: ngo.isVerified,
      registrationId: ngo._id.toString().slice(-8), // Generate registration ID
      documentName: ngo.verificationDoc ? ngo.verificationDoc.split('/').pop() : 'No document',
      documentPath: ngo.verificationDoc,
      createdAt: ngo.createdAt,
      verificationDoc: ngo.verificationDoc ? `${API_BASE_URL}${ngo.verificationDoc}` : null
    }));

    res.json(ngosWithUrls);
  } catch (err) {
    console.error("Error fetching pending NGOs:", err);
    res.status(500).json({ message: "Failed to fetch pending NGOs" });
  }
};

// Approve NGO
export const approveNGO = async (req, res) => {
  try {
    const { id } = req.params;

    const ngo = await User.findById(id);
    if (!ngo) {
      return res.status(404).json({ message: "NGO not found" });
    }

    if (ngo.role !== "ngo") {
      return res.status(400).json({ message: "User is not an NGO" });
    }

    ngo.isVerified = true;
    await ngo.save();

    res.json({ message: "NGO approved successfully", ngo });
  } catch (err) {
    console.error("Error approving NGO:", err);
    res.status(500).json({ message: "Failed to approve NGO" });
  }
};

// Reject NGO
export const rejectNGO = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const ngo = await User.findById(id);
    if (!ngo) {
      return res.status(404).json({ message: "NGO not found" });
    }

    ngo.isVerified = false;
    await ngo.save();

    res.json({ message: "NGO rejected", reason });
  } catch (err) {
    console.error("Error rejecting NGO:", err);
    res.status(500).json({ message: "Failed to reject NGO" });
  }
};

// Get all donations for admin
export const getAllDonations = async (req, res) => {
  try {
    const donations = await Donation.find()
      .populate("donor", "name email")
      .sort({ createdAt: -1 });

    res.json(donations);
  } catch (err) {
    console.error("Error fetching all donations:", err);
    res.status(500).json({ message: "Failed to fetch donations" });
  }
};

// Get all claims for admin
export const getAllClaims = async (req, res) => {
  try {
    const claims = await Claim.find()
      .populate("donation", "title description category")
      .populate("ngo", "name")
      .populate("donor", "name")
      .sort({ createdAt: -1 });

    res.json(claims);
  } catch (err) {
    console.error("Error fetching claims:", err);
    res.status(500).json({ message: "Failed to fetch claims" });
  }
};

// Approve donor disable request
export const approveDonorDisable = async (req, res) => {
  try {
    const { donorId } = req.params;

    const donor = await User.findById(donorId);
    if (!donor) {
      return res.status(404).json({ message: "Donor not found" });
    }

    // Mark donor as disabled (add a field or use a flag)
    donor.isVerified = false; // Simple flag to disable
    await donor.save();

    // Update DonorDisableRequest status
    const disableRequest = await DonorDisableRequest.findOne({ donor: donorId });
    if (disableRequest) {
      disableRequest.status = "approved";
      await disableRequest.save();
    }

    res.json({ message: "Donor account disabled", donor });
  } catch (err) {
    console.error("Error approving donor disable:", err);
    res.status(500).json({ message: "Failed to disable donor" });
  }
};

// Reject donor disable request
export const rejectDonorDisable = async (req, res) => {
  try {
    const { donorId } = req.params;

    const disableRequest = await DonorDisableRequest.findOne({ donor: donorId });
    if (disableRequest) {
      disableRequest.status = "rejected";
      await disableRequest.save();
    }

    res.json({ message: "Donor disable request rejected" });
  } catch (err) {
    console.error("Error rejecting donor disable:", err);
    res.status(500).json({ message: "Failed to reject request" });
  }
};

// Disable donor account (from report)
export const disableDonor = async (req, res) => {
  try {
    const { donorId } = req.params;

    const donor = await User.findById(donorId);
    if (!donor) {
      return res.status(404).json({ message: "Donor not found" });
    }

    if (donor.role !== "donor") {
      return res.status(400).json({ message: "User is not a donor" });
    }

    // Delete donor account
    await User.findByIdAndDelete(donorId);

    // Update all related reports to "resolved"
    await Report.updateMany(
      { donor: donorId },
      { status: "resolved" }
    );

    // Update DonorDisableRequest
    const disableRequest = await DonorDisableRequest.findOne({ donor: donorId });
    if (disableRequest) {
      disableRequest.status = "approved";
      await disableRequest.save();
    }

    res.json({ message: "Donor account disabled and removed successfully" });
  } catch (err) {
    console.error("Error disabling donor:", err);
    res.status(500).json({ message: "Failed to disable donor" });
  }
};

// Ignore/Mark report as valid (admin reviewed and decided it's not serious)
export const ignoreReport = async (req, res) => {
  try {
    const { reportId } = req.params;

    const report = await Report.findById(reportId);
    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    report.status = "ignored";
    await report.save();

    res.json({ message: "Report marked as ignored", report });
  } catch (err) {
    console.error("Error ignoring report:", err);
    res.status(500).json({ message: "Failed to ignore report" });
  }
};

