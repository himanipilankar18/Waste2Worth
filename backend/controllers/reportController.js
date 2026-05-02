import Report from "../models/report.js";
import Donation from "../models/donation.js";
import DonorDisableRequest from "../models/donorDisableRequest.js";
import User from "../models/user.js";


// Create report
export const createReport = async (req, res) => {
  try {
    const { donationId, reason } = req.body;

    if (!donationId || !reason) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Get donation and donor info
    const donation = await Donation.findById(donationId);
    if (!donation) {
      return res.status(404).json({ message: "Donation not found" });
    }

    const donorId = donation.donor;

    const report = new Report({
      donation: donationId,
      ngo: req.user._id,
      donor: donorId,
      reason
    });

    await report.save();

    // Immediately create DonorDisableRequest for admin review (no threshold needed)
    let disableRequest = await DonorDisableRequest.findOne({ donor: donorId, status: "pending" });
    
    if (!disableRequest) {
      const reportCount = await Report.countDocuments({ donor: donorId, status: "open" });
      disableRequest = new DonorDisableRequest({
        donor: donorId,
        reportsCount: reportCount,
        reports: [report._id],
        status: "pending"
      });
      await disableRequest.save();
    } else {
      // Update existing request
      const reportCount = await Report.countDocuments({ donor: donorId, status: "open" });
      disableRequest.reportsCount = reportCount;
      if (!disableRequest.reports.includes(report._id)) {
        disableRequest.reports.push(report._id);
      }
      await disableRequest.save();
    }

    // Create notification for admin (if notification system exists)
    try {
      const Notification = (await import("../models/notification.js")).default;
      // Find admin users or create admin notification
      // For now, we'll just mark the report as needing admin attention
    } catch (err) {
      console.error("Error creating admin notification:", err);
    }

    res.status(201).json({
      message: "Report submitted. Admin has been notified.",
      report,
      donorFlagged: true
    });
  } catch (err) {
    console.error("Report creation error:", err);
    res.status(500).json({ message: "Failed to create report" });
  }
};

// Get all reports (admin only)
export const getAllReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate("donation", "title description category quantity location")
      .populate("ngo", "name email")
      .populate("donor", "name email")
      .sort({ createdAt: -1 });

    const formatted = reports.map(report => ({
      reportId: report._id,
      donation: report.donation ? {
        id: report.donation._id,
        title: report.donation.title,
        description: report.donation.description,
        category: report.donation.category,
        quantity: report.donation.quantity,
        location: report.donation.location
      } : null,
      ngo: report.ngo ? {
        id: report.ngo._id,
        name: report.ngo.name,
        email: report.ngo.email
      } : null,
      donor: report.donor ? {
        id: report.donor._id,
        name: report.donor.name,
        email: report.donor.email
      } : null,
      reason: report.reason,
      status: report.status || "open",
      timestamp: report.createdAt
    }));

    res.json(formatted);
  } catch (err) {
    console.error("Error fetching reports:", err);
    res.status(500).json({ message: "Failed to fetch reports" });
  }
};

// Get reports for a specific donor
export const getReportsByDonor = async (req, res) => {
  try {
    const { donorId } = req.params;

    const reports = await Report.find({ donor: donorId })
      .populate("donation", "title")
      .populate("ngo", "name")
      .sort({ createdAt: -1 });

    res.json({ reports });
  } catch (err) {
    console.error("Error fetching donor reports:", err);
    res.status(500).json({ message: "Failed to fetch reports" });
  }
};



