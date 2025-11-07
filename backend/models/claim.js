// backend/models/claim.js
import mongoose from "mongoose";

const claimSchema = new mongoose.Schema(
  {
    donation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Donation",
      required: true,
    },
    ngo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["requested", "approved", "picked_up", "delivered", "rejected", "cancelled"],
      default: "requested",
    },
    notes: { type: String },
    ngoNotes: { type: String },
    donorNotes: { type: String },
    pickupScheduled: { type: Date },
    pickupAddress: { type: String },
    pickupContact: { type: String },
    urgency: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium"
    },
    cancellationReason: { type: String },
    // Optional who approved it (admin/user)
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Claim", claimSchema);
