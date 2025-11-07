import Claim from "../models/claim.js";
import Donation from "../models/donation.js";
import User from "../models/user.js";
import Notification from "../models/notification.js";

// Create a new claim
export const createClaim = async (req, res) => {
  try {
    const { donationId, ngoNotes, pickupScheduled, pickupAddress, pickupContact } = req.body;
    const ngoId = req.user._id;

    // Validate required fields
    if (!donationId) {
      return res.status(400).json({ message: "Donation ID is required" });
    }

    // Check if donation exists and is available
    const donation = await Donation.findById(donationId).populate('donor', 'name email');
    if (!donation) {
      return res.status(404).json({ message: "Donation not found" });
    }

    // Check if donation is available
    if (donation.status && donation.status !== 'available') {
      return res.status(400).json({ message: "Donation is no longer available" });
    }

    if (donation.isExpired) {
      return res.status(400).json({ message: "Donation has expired" });
    }

    // Check if NGO has already claimed this donation
    const existingClaim = await Claim.findOne({ 
      donation: donationId, 
      ngo: ngoId,
      status: { $in: ['requested', 'approved'] }
    });

    if (existingClaim) {
      return res.status(400).json({ message: "You have already claimed this donation" });
    }

    // Get donor ID - handle both populated and ObjectId cases
    const donorId = donation.donor._id || donation.donor;

    // Create the claim
    const claim = await Claim.create({
      donation: donationId,
      ngo: ngoId,
      donor: donorId,
      ngoNotes,
      pickupScheduled: pickupScheduled ? new Date(pickupScheduled) : undefined,
      pickupAddress,
      pickupContact,
      urgency: donation.urgency || 'medium',
      status: 'requested'
    });

    // Update donation status to claimed
    donation.status = 'claimed';
    donation.claimedBy = ngoId;
    donation.claimDate = new Date();
    await donation.save();

    // Create notifications
    const donorIdForNotification = donation.donor._id || donation.donor;
    
    try {
      await Notification.createForUser(
        donorIdForNotification,
        'claim_approved',
        'New Claim on Your Donation',
        `Your donation "${donation.title}" has been claimed by an NGO.`,
        {
          donation: donationId,
          claim: claim._id,
          priority: 'high'
        }
      );
    } catch (notifErr) {
      console.error("Notification creation failed (non-critical):", notifErr);
    }

    try {
      await Notification.createForUser(
        ngoId,
        'claim_approved',
        'Claim Submitted Successfully',
        `Your claim for "${donation.title}" has been submitted and is pending donor approval.`,
        {
          donation: donationId,
          claim: claim._id,
          priority: 'medium'
        }
      );
    } catch (notifErr) {
      console.error("Notification creation failed (non-critical):", notifErr);
    }


    // Populate the response
    await claim.populate([
      { path: 'donation', select: 'title description category photos location' },
      { path: 'donor', select: 'name email' }
    ]);

    res.status(201).json(claim);

  } catch (err) {
    console.error("Error creating claim:", err);
    res.status(500).json({ message: "Error creating claim" });
  }
};

// Get all claims for an NGO
export const getMyClaims = async (req, res) => {
  try {
    const ngoId = req.user._id;
    const { status, page = 1, limit = 10 } = req.query;

    const query = { ngo: ngoId };
    if (status) {
      query.status = status;
    }

    const claims = await Claim.find(query)
      .populate('donation', 'title description category photos location urgency expiryDate')
      .populate('donor', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Claim.countDocuments(query);

    res.json({
      claims,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });

  } catch (err) {
    console.error("Error fetching claims:", err);
    res.status(500).json({ message: "Error fetching claims" });
  }
};

// Get claim by ID
export const getClaimById = async (req, res) => {
  try {
    const claim = await Claim.findById(req.params.id)
      .populate('donation', 'title description category photos location urgency expiryDate')
      .populate('ngo', 'name email')
      .populate('donor', 'name email');

    if (!claim) {
      return res.status(404).json({ message: "Claim not found" });
    }

    // Check if user has access to this claim
    if (claim.ngo._id.toString() !== req.user._id.toString() && claim.donor._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to view this claim" });
    }

    res.json(claim);

  } catch (err) {
    console.error("Error fetching claim:", err);
    res.status(500).json({ message: "Error fetching claim" });
  }
};

// Update claim status (for donors to approve/reject)
export const updateClaimStatus = async (req, res) => {
  try {
    const { status, donorNotes, cancellationReason } = req.body;
    const claimId = req.params.id;

    const claim = await Claim.findById(claimId)
      .populate('donation')
      .populate('ngo', 'name email');

    if (!claim) {
      return res.status(404).json({ message: "Claim not found" });
    }

    // Check if user is the donor
    if (claim.donor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the donor can update claim status" });
    }

    // Validate status transition
    const validTransitions = {
      'requested': ['approved', 'rejected'],
      'approved': ['picked_up'],
      'picked_up': ['delivered'],
      'rejected': [],
      'delivered': [],
      'cancelled': []
    };

    if (!validTransitions[claim.status]?.includes(status)) {
      return res.status(400).json({ 
        message: `Cannot transition from ${claim.status} to ${status}` 
      });
    }

    // Update claim
    claim.status = status;
    if (donorNotes) claim.donorNotes = donorNotes;
    if (cancellationReason) claim.cancellationReason = cancellationReason;

    await claim.save();

    // Update donation status
    if (status === 'approved') {
      claim.donation.status = 'claimed';
    } else if (status === 'rejected') {
      claim.donation.status = 'available';
      claim.donation.claimedBy = undefined;
      claim.donation.claimDate = undefined;
    } else if (status === 'picked_up') {
      claim.donation.status = 'picked_up';
    } else if (status === 'delivered') {
      claim.donation.status = 'delivered';
    }

    await claim.donation.save();

    // Create notifications
    const notificationType = status === 'approved' ? 'claim_approved' : 
                           status === 'rejected' ? 'claim_rejected' : 
                           'claim_status_update';

    await Notification.createForUser(
      claim.ngo._id,
      notificationType,
      `Claim ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      `Your claim for "${claim.donation.title}" has been ${status}.`,
      {
        donation: claim.donation._id,
        claim: claim._id,
        priority: status === 'approved' ? 'high' : 'medium'
      }
    );

    res.json(claim);

  } catch (err) {
    console.error("Error updating claim status:", err);
    res.status(500).json({ message: "Error updating claim status" });
  }
};

// Update claim details (for NGOs)
export const updateClaim = async (req, res) => {
  try {
    const { ngoNotes, pickupScheduled, pickupAddress, pickupContact } = req.body;
    const claimId = req.params.id;

    const claim = await Claim.findById(claimId);

    if (!claim) {
      return res.status(404).json({ message: "Claim not found" });
    }

    // Check if user is the NGO who made the claim
    if (claim.ngo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to update this claim" });
    }

    // Update fields
    if (ngoNotes !== undefined) claim.ngoNotes = ngoNotes;
    if (pickupScheduled !== undefined) claim.pickupScheduled = new Date(pickupScheduled);
    if (pickupAddress !== undefined) claim.pickupAddress = pickupAddress;
    if (pickupContact !== undefined) claim.pickupContact = pickupContact;

    await claim.save();

    res.json(claim);

  } catch (err) {
    console.error("Error updating claim:", err);
    res.status(500).json({ message: "Error updating claim" });
  }
};

// Cancel claim
export const cancelClaim = async (req, res) => {
  try {
    const { cancellationReason } = req.body;
    const claimId = req.params.id;

    const claim = await Claim.findById(claimId)
      .populate('donation')
      .populate('donor', 'name email');

    if (!claim) {
      return res.status(404).json({ message: "Claim not found" });
    }

    // Check if user can cancel (NGO or donor)
    if (claim.ngo.toString() !== req.user._id.toString() && claim.donor._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to cancel this claim" });
    }

    // Update claim
    claim.status = 'cancelled';
    claim.cancellationReason = cancellationReason;
    await claim.save();

    // Update donation status
    claim.donation.status = 'available';
    claim.donation.claimedBy = undefined;
    claim.donation.claimDate = undefined;
    await claim.donation.save();

    // Create notifications
    await Notification.createForUser(
      claim.ngo.toString() === req.user._id.toString() ? claim.donor._id : claim.ngo,
      'claim_status_update',
      'Claim Cancelled',
      `The claim for "${claim.donation.title}" has been cancelled.`,
      {
        donation: claim.donation._id,
        claim: claim._id,
        priority: 'medium'
      }
    );

    res.json({ message: "Claim cancelled successfully" });

  } catch (err) {
    console.error("Error cancelling claim:", err);
    res.status(500).json({ message: "Error cancelling claim" });
  }
};

// Get claim statistics for NGO
export const getClaimStats = async (req, res) => {
  try {
    const ngoId = req.user._id;

    const stats = await Claim.aggregate([
      { $match: { ngo: ngoId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalClaims = await Claim.countDocuments({ ngo: ngoId });
    const pendingClaims = await Claim.countDocuments({ ngo: ngoId, status: 'requested' });
    const approvedClaims = await Claim.countDocuments({ ngo: ngoId, status: 'approved' });
    const deliveredClaims = await Claim.countDocuments({ ngo: ngoId, status: 'delivered' });

    res.json({
      totalClaims,
      pendingClaims,
      approvedClaims,
      deliveredClaims,
      statusBreakdown: stats
    });

  } catch (err) {
    console.error("Error fetching claim stats:", err);
    res.status(500).json({ message: "Error fetching claim statistics" });
  }
};













