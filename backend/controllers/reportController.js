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

    // Check if donor has >= 5 reports
    const reportCount = await Report.countDocuments({ donor: donorId, status: "open" });
    
    if (reportCount >= 5) {
      // Create or update DonorDisableRequest
      let disableRequest = await DonorDisableRequest.findOne({ donor: donorId });
      
      if (disableRequest) {
        disableRequest.reportsCount = reportCount;
        disableRequest.reports.push(report._id);
        await disableRequest.save();
      } else {
        disableRequest = new DonorDisableRequest({
          donor: donorId,
          reportsCount: reportCount,
          reports: [report._id],
          status: "pending"
        });
        await disableRequest.save();
      }

      return res.status(201).json({
        message: "Report submitted. Donor flagged for admin review.",
        report,
        donorFlagged: true
      });
    }

    res.status(201).json({
      message: "Report submitted successfully",
      report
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
      .populate("donation", "title")
      .populate("ngo", "name email")
      .populate("donor", "name email")
      .sort({ createdAt: -1 });

    const formatted = reports.map(report => {
      const reporterType = report.ngo ? "NGO" : "Donor";
      const reportedItem = report.donation
        ? { type: "Donation", id: report.donation._id, title: report.donation.title }
        : { type: "Unknown", id: null, title: "N/A" };

      return {
        reportId: report._id,
        reportedItem,
        reason: report.reason,
        reporterType,
        status: report.status,
        timestamp: report.createdAt
      };
    });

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



