import mongoose from "mongoose";

const recommendationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    donation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Donation",
      required: true
    },
    // Recommendation details
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    reasons: [{
      type: String,
      enum: [
        "category_match", "location_proximity", "urgency_match", "historical_preference",
        "capacity_match", "timing_match", "condition_match", "quantity_match"
      ]
    }],
    // AI algorithm details
    algorithm: {
      type: String,
      enum: ["collaborative", "content_based", "hybrid", "ml_model"],
      default: "hybrid"
    },
    modelVersion: String,
    // Recommendation metadata
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.5
    },
    // User interaction tracking
    status: {
      type: String,
      enum: ["generated", "viewed", "clicked", "claimed", "dismissed", "expired"],
      default: "generated"
    },
    viewedAt: Date,
    clickedAt: Date,
    claimedAt: Date,
    dismissedAt: Date,
    // Expiry
    expiresAt: {
      type: Date,
      default: function() {
        // Recommendations expire after 7 days
        return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      }
    },
    // Context data used for recommendation
    context: {
      userLocation: {
        lat: Number,
        lng: Number
      },
      userPreferences: [String],
      userHistory: {
        totalClaims: Number,
        preferredCategories: [String],
        avgPickupDistance: Number,
        lastActivity: Date
      },
      donationContext: {
        urgency: String,
        category: String,
        distance: Number,
        age: Number // days since posted
      }
    },
    // Feedback for improving recommendations
    feedback: {
      rating: {
        type: Number,
        min: 1,
        max: 5
      },
      comments: String,
      helpful: Boolean,
      reportedAt: Date
    }
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes
recommendationSchema.index({ user: 1, status: 1, score: -1 });
recommendationSchema.index({ donation: 1 });
recommendationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index
recommendationSchema.index({ algorithm: 1, modelVersion: 1 });

// Virtuals
recommendationSchema.virtual('isActive').get(function() {
  return this.status === 'generated' && (!this.expiresAt || new Date() < this.expiresAt);
});

recommendationSchema.virtual('isExpired').get(function() {
  return this.expiresAt && new Date() > this.expiresAt;
});

recommendationSchema.virtual('ageInHours').get(function() {
  return Math.floor((Date.now() - this.createdAt) / (1000 * 60 * 60));
});

recommendationSchema.virtual('priorityScore').get(function() {
  let score = this.score;
  
  // Boost score for urgent items
  if (this.context.donationContext.urgency === 'high') {
    score += 20;
  }
  
  // Boost score for nearby items
  if (this.context.donationContext.distance < 10) {
    score += 15;
  }
  
  // Boost score for fresh items
  if (this.context.donationContext.age < 1) {
    score += 10;
  }
  
  return Math.min(score, 100);
});

// Static methods
recommendationSchema.statics.generateForUser = async function(userId, limit = 10) {
  // This would typically call an AI service
  // For now, return a placeholder
  return await this.find({
    user: userId,
    status: 'generated',
    expiresAt: { $gt: new Date() }
  })
  .sort({ score: -1 })
  .limit(limit)
  .populate('donation');
};

recommendationSchema.statics.getTopRecommendations = async function(userId, limit = 5) {
  return await this.find({
    user: userId,
    status: 'generated',
    expiresAt: { $gt: new Date() }
  })
  .sort({ score: -1 })
  .limit(limit)
  .populate('donation');
};

recommendationSchema.statics.markAsViewed = async function(userId, donationId) {
  return await this.findOneAndUpdate(
    { user: userId, donation: donationId, status: 'generated' },
    { 
      status: 'viewed',
      viewedAt: new Date()
    },
    { new: true }
  );
};

recommendationSchema.statics.markAsClaimed = async function(userId, donationId) {
  return await this.findOneAndUpdate(
    { user: userId, donation: donationId },
    { 
      status: 'claimed',
      claimedAt: new Date()
    },
    { new: true }
  );
};

// Instance methods
recommendationSchema.methods.markAsViewed = function() {
  this.status = 'viewed';
  this.viewedAt = new Date();
  return this.save();
};

recommendationSchema.methods.markAsClicked = function() {
  this.status = 'clicked';
  this.clickedAt = new Date();
  return this.save();
};

recommendationSchema.methods.markAsClaimed = function() {
  this.status = 'claimed';
  this.claimedAt = new Date();
  return this.save();
};

recommendationSchema.methods.markAsDismissed = function() {
  this.status = 'dismissed';
  this.dismissedAt = new Date();
  return this.save();
};

recommendationSchema.methods.addFeedback = function(rating, comments, helpful) {
  this.feedback = {
    rating,
    comments,
    helpful,
    reportedAt: new Date()
  };
  return this.save();
};

// Pre-save middleware
recommendationSchema.pre('save', function(next) {
  // Auto-expire old recommendations
  if (this.isNew && this.status === 'generated') {
    this.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  }
  
  // Update confidence based on reasons
  if (this.reasons && this.reasons.length > 0) {
    this.confidence = Math.min(this.reasons.length * 0.2, 1);
  }
  
  next();
});

export default mongoose.model("Recommendation", recommendationSchema);















