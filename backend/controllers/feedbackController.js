import Feedback from "../models/feedback.js";
import Donation from "../models/donation.js";

// Create feedback
export const createFeedback = async (req, res) => {
  try {
    const { donationId, message } = req.body;

    if (!donationId || !message) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Get donation and donor info
    const donation = await Donation.findById(donationId);
    if (!donation) {
      return res.status(404).json({ message: "Donation not found" });
    }

    const donorId = donation.donor;

    const feedback = new Feedback({
      donation: donationId,
      ngo: req.user._id,
      donor: donorId,
      message
    });

    await feedback.save();

    res.status(201).json({
      message: "Feedback submitted successfully",
      feedback
    });
  } catch (err) {
    console.error("Feedback creation error:", err);
    res.status(500).json({ message: "Failed to create feedback" });
  }
};

// Get feedback for a donation
export const getFeedbackByDonation = async (req, res) => {
  try {
    const { donationId } = req.params;

    const feedbacks = await Feedback.find({ donation: donationId })
      .populate("ngo", "name")
      .sort({ createdAt: -1 });

    res.json({ feedbacks });
  } catch (err) {
    console.error("Error fetching feedback:", err);
    res.status(500).json({ message: "Failed to fetch feedback" });
  }
};



