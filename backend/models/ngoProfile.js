import mongoose from "mongoose";

const ngoProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },
    organizationName: {
      type: String,
      required: [true, "Organization name is required"],
      trim: true,
      maxlength: [200, "Organization name cannot exceed 200 characters"]
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"]
    },
    website: {
      type: String,
      trim: true,
      validate: {
        validator: function(v) {
          if (!v) return true;
          return /^https?:\/\/.+/.test(v);
        },
        message: "Website must be a valid URL"
      }
    },
    phone: {
      type: String,
      trim: true,
      validate: {
        validator: function(v) {
          if (!v) return true;
          return /^[\+]?[1-9][\d]{0,15}$/.test(v);
        },
        message: "Phone number must be valid"
      }
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: { type: String, default: "India" },
      coordinates: {
        lat: { type: Number, min: -90, max: 90 },
        lng: { type: Number, min: -180, max: 180 }
      }
    },
    // NGO-specific preferences
    preferredCategories: [{
      type: String,
      enum: ["food", "clothing", "education", "healthcare", "medicine", "electronics", "furniture"]
    }],
    maxPickupDistance: {
      type: Number,
      default: 50, // km
      min: 1,
      max: 500
    },
    operatingHours: {
      monday: { open: String, close: String, closed: Boolean },
      tuesday: { open: String, close: String, closed: Boolean },
      wednesday: { open: String, close: String, closed: Boolean },
      thursday: { open: String, close: String, closed: Boolean },
      friday: { open: String, close: String, closed: Boolean },
      saturday: { open: String, close: String, closed: Boolean },
      sunday: { open: String, close: String, closed: Boolean }
    },
    // Capacity and preferences
    maxDailyPickups: {
      type: Number,
      default: 5,
      min: 1,
      max: 50
    },
    preferredPickupTimes: [String], // ["morning", "afternoon", "evening"]
    // Contact preferences
    contactPreferences: {
      email: { type: Boolean, default: true },
      phone: { type: Boolean, default: true },
      sms: { type: Boolean, default: false }
    },
    // Verification details
    registrationNumber: String,
    taxExemptionNumber: String,
    licenseNumber: String,
    // Impact tracking
    totalItemsReceived: { type: Number, default: 0 },
    totalLivesImpacted: { type: Number, default: 0 },
    co2Saved: { type: Number, default: 0 }, // in kg
    // Social media
    socialMedia: {
      facebook: String,
      twitter: String,
      instagram: String,
      linkedin: String
    },
    // Additional documents
    additionalDocs: [{
      name: String,
      url: String,
      uploadedAt: { type: Date, default: Date.now }
    }],
    // Status and settings
    isActive: { type: Boolean, default: true },
    autoClaimEnabled: { type: Boolean, default: false }, // For AI auto-claiming
    notificationSettings: {
      newDonations: { type: Boolean, default: true },
      urgentItems: { type: Boolean, default: true },
      claimUpdates: { type: Boolean, default: true },
      weeklyReport: { type: Boolean, default: true }
    }
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes
ngoProfileSchema.index({ user: 1 });
ngoProfileSchema.index({ "address.coordinates": "2dsphere" });
ngoProfileSchema.index({ preferredCategories: 1 });
ngoProfileSchema.index({ isActive: 1 });

// Virtuals
ngoProfileSchema.virtual('fullAddress').get(function() {
  const addr = this.address;
  if (!addr) return '';
  return `${addr.street || ''}, ${addr.city || ''}, ${addr.state || ''} ${addr.zipCode || ''}`.trim();
});

ngoProfileSchema.virtual('isOpenNow').get(function() {
  const now = new Date();
  const day = now.toLocaleLowerCase().slice(0, 3);
  const time = now.toTimeString().slice(0, 5);
  
  const todayHours = this.operatingHours[day];
  if (!todayHours || todayHours.closed) return false;
  
  return time >= todayHours.open && time <= todayHours.close;
});

ngoProfileSchema.virtual('impactScore').get(function() {
  // Calculate impact score based on various factors
  const itemsScore = Math.min(this.totalItemsReceived / 100, 10);
  const livesScore = Math.min(this.totalLivesImpacted / 50, 10);
  const co2Score = Math.min(this.co2Saved / 1000, 10);
  
  return Math.round((itemsScore + livesScore + co2Score) / 3 * 10) / 10;
});

// Pre-save middleware
ngoProfileSchema.pre('save', function(next) {
  // Normalize categories
  if (this.preferredCategories) {
    this.preferredCategories = this.preferredCategories.map(cat => cat.toLowerCase());
  }
  
  // Validate operating hours format
  Object.keys(this.operatingHours || {}).forEach(day => {
    const hours = this.operatingHours[day];
    if (hours && !hours.closed) {
      if (hours.open && !/^\d{2}:\d{2}$/.test(hours.open)) {
        throw new Error(`Invalid time format for ${day}.open`);
      }
      if (hours.close && !/^\d{2}:\d{2}$/.test(hours.close)) {
        throw new Error(`Invalid time format for ${day}.close`);
      }
    }
  });
  
  next();
});

export default mongoose.model("NGOProfile", ngoProfileSchema);


