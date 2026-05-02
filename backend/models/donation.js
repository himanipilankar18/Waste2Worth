import mongoose from "mongoose";

const donationSchema = new mongoose.Schema(
  {
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },

    category: {
      type: String,
      enum: {
        values: [
          "food",
          "clothing",
          "education",
          "healthcare",
          "medicine",
          "electronics",
          "furniture",
        ],
        message:
          "Category must be one of: food, clothing, education, healthcare, medicine, electronics, furniture",
      },
      required: [true, "Category is required"],
      lowercase: true,
    },

    expiryDate: {
      type: Date,
      validate: {
        validator: function (value) {
          if (!value) return true;
          return value > new Date();
        },
        message: "Expiry date must be in the future",
      },
    },

    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [1, "Quantity must be at least 1"],
      max: [1000, "Quantity cannot exceed 1000"],
    },

    photos: {
      type: [String],
      required: [true, "At least one image is required"],
      validate: {
        validator: function (photos) {
          return photos && photos.length > 0;
        },
        message: "At least one image is required",
      },
    },

    // Publicly accessible URLs for images (e.g., http://host/uploads/..)
    imageUrls: {
      type: [String],
      default: [],
    },

    // New: optional pickup location description provided by donor
    pickupDescription: {
      type: String,
      trim: true,
      maxlength: [200, "Pickup description cannot exceed 200 characters"],
    },

    location: {
      type: {
        address: {
          type: String,
          required: [true, "Address is required"],
          trim: true,
        },
        lat: {
          type: Number,
          min: -90,
          max: 90,
        },
        lng: {
          type: Number,
          min: -180,
          max: 180,
        },
      },
      required: true,
    },

    status: {
      type: String,
      enum: {
        values: ["available", "claimed", "picked_up", "delivered", "cancelled"],
        message:
          "Status must be one of: available, claimed, picked_up, delivered, cancelled",
      },
      default: "available",
    },

    // Claiming information
    claimedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    claimDate: Date,

    // Urgency and priority
    urgency: {
      type: String,
      enum: { values: ["low", "medium", "high"] },
      default: "medium",
    },

    // Additional metadata
    tags: [String],
    condition: {
      type: String,
      enum: ["excellent", "good", "fair", "poor"],
      default: "good",
    },
    proximityScore: Number,

    // ✅ NEW (non-breaking): NGO proof uploads
    pickupProofs: {
      type: [String],
      default: [],
    },
    deliveryProofs: {
      type: [String],
      default: [],
    },
    proofOfDelivery: {
      type: String,
      default: null,
    },
    deliveredAt: Date,
    
    // ✅ NEW: NGO rating and feedback for donor
    ngoRating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    ngoFeedback: {
      type: String,
      trim: true,
      maxlength: [500, "Feedback cannot exceed 500 characters"],
      default: null,
    },
    ngoRatedAt: Date,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtuals (unchanged + kept)
donationSchema.virtual("isExpired").get(function () {
  if (!this.expiryDate) return false;
  return new Date() > this.expiryDate;
});

donationSchema.virtual("isExpiringSoon").get(function () {
  if (!this.expiryDate) return false;
  const twoDaysFromNow = new Date();
  twoDaysFromNow.setDate(twoDaysFromNow.getDate() + 2);
  return this.expiryDate <= twoDaysFromNow;
});

donationSchema.virtual("isUrgent").get(function () {
  if (this.urgency === "high") return true;
  if (this.isExpiringSoon) return true;
  return false;
});

donationSchema.virtual("daysUntilExpiry").get(function () {
  if (!this.expiryDate) return null;
  const now = new Date();
  const diffTime = this.expiryDate - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

donationSchema.virtual("isClaimable").get(function () {
  return this.status === "available" && !this.isExpired;
});

donationSchema.virtual("urgencyScore").get(function () {
  let score = 0;
  switch (this.urgency) {
    case "high":
      score += 3;
      break;
    case "medium":
      score += 2;
      break;
    case "low":
      score += 1;
      break;
  }
  if (this.isExpiringSoon) score += 2;
  if (this.isExpired) score += 3;

  const daysOld = Math.floor(
    (Date.now() - this.createdAt) / (1000 * 60 * 60 * 24)
  );
  if (daysOld > 7) score += 2;
  else if (daysOld > 3) score += 1;

  return Math.min(score, 10);
});

// Pre-save (unchanged)
donationSchema.pre("save", function (next) {
  if (this.category) {
    this.category = this.category.toLowerCase();
  }

  // Expiry required only for food & medicine
  if (this.category && !["food", "medicine"].includes(this.category)) {
    if (this.category === "healthcare" && !this.expiryDate) {
      // Optional expiry for healthcare
    } else {
      this.expiryDate = undefined;
    }
  }

  next();
});

export default mongoose.model("Donation", donationSchema);
