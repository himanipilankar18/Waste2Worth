import Recommendation from "../models/recommendation.js";
import Donation from "../models/donation.js";
import NGOProfile from "../models/ngoProfile.js";
import Claim from "../models/claim.js";

// Get recommendations for NGO
export const getRecommendations = async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 10, category, urgency } = req.query;

    // Get NGO profile for preferences
    const ngoProfile = await NGOProfile.findOne({ user: userId });
    if (!ngoProfile) {
      return res.status(404).json({ message: "NGO profile not found" });
    }

    // Build query for available donations
    let donationQuery = { 
      status: 'available',
      isExpired: { $ne: true }
    };

    // Filter by category if specified
    if (category) {
      donationQuery.category = category.toLowerCase();
    } else if (ngoProfile.preferredCategories.length > 0) {
      donationQuery.category = { $in: ngoProfile.preferredCategories };
    }

    // Filter by urgency if specified
    if (urgency) {
      donationQuery.urgency = urgency.toLowerCase();
    }

    // Get available donations
    const donations = await Donation.find(donationQuery)
      .populate('donor', 'name email')
      .sort({ urgencyScore: -1, createdAt: -1 })
      .limit(50); // Get more to calculate recommendations

    // Calculate recommendations
    const recommendations = await calculateRecommendations(userId, donations, ngoProfile);

    // Filter by limit
    const limitedRecommendations = recommendations.slice(0, parseInt(limit));

    // Save recommendations to database
    const savedRecommendations = await Promise.all(
      limitedRecommendations.map(async (rec) => {
        const existing = await Recommendation.findOne({
          user: userId,
          donation: rec.donation._id,
          status: 'generated'
        });

        if (existing) {
          return existing;
        }

        return await Recommendation.create({
          user: userId,
          donation: rec.donation._id,
          score: rec.score,
          reasons: rec.reasons,
          algorithm: 'hybrid',
          context: {
            userLocation: ngoProfile.address.coordinates,
            userPreferences: ngoProfile.preferredCategories,
            userHistory: {
              totalClaims: await Claim.countDocuments({ ngo: userId }),
              preferredCategories: ngoProfile.preferredCategories,
              avgPickupDistance: ngoProfile.maxPickupDistance,
              lastActivity: new Date()
            },
            donationContext: {
              urgency: rec.donation.urgency,
              category: rec.donation.category,
              distance: rec.distance,
              age: Math.floor((Date.now() - rec.donation.createdAt) / (1000 * 60 * 60 * 24))
            }
          }
        });
      })
    );

    // Populate donation data
    await Recommendation.populate(savedRecommendations, {
      path: 'donation',
      populate: { path: 'donor', select: 'name email' }
    });

    res.json(savedRecommendations);

  } catch (err) {
    console.error("Error fetching recommendations:", err);
    res.status(500).json({ message: "Error fetching recommendations" });
  }
};

// Calculate recommendations (AI logic)
async function calculateRecommendations(userId, donations, ngoProfile) {
  const recommendations = [];

  for (const donation of donations) {
    let score = 0;
    const reasons = [];

    // Category match (30 points)
    if (ngoProfile.preferredCategories.includes(donation.category)) {
      score += 30;
      reasons.push('category_match');
    }

    // Location proximity (25 points)
    if (ngoProfile.address.coordinates && donation.location.coordinates) {
      const distance = calculateDistance(
        ngoProfile.address.coordinates.lat,
        ngoProfile.address.coordinates.lng,
        donation.location.lat,
        donation.location.lng
      );

      if (distance <= ngoProfile.maxPickupDistance) {
        const proximityScore = Math.max(0, 25 - (distance / ngoProfile.maxPickupDistance) * 25);
        score += proximityScore;
        reasons.push('location_proximity');
      }
    }

    // Urgency match (20 points)
    if (donation.urgency === 'high') {
      score += 20;
      reasons.push('urgency_match');
    } else if (donation.urgency === 'medium') {
      score += 10;
    }

    // Historical preference (15 points)
    const userClaims = await Claim.find({ ngo: userId });
    const categoryCount = userClaims.filter(claim => 
      claim.donation && claim.donation.category === donation.category
    ).length;
    
    if (categoryCount > 0) {
      score += Math.min(15, categoryCount * 3);
      reasons.push('historical_preference');
    }

    // Capacity match (10 points)
    const todayClaims = await Claim.countDocuments({
      ngo: userId,
      createdAt: { $gte: new Date().setHours(0, 0, 0, 0) }
    });

    if (todayClaims < ngoProfile.maxDailyPickups) {
      score += 10;
      reasons.push('capacity_match');
    }

    // Only include if score is above threshold
    if (score >= 30) {
      recommendations.push({
        donation,
        score: Math.round(score),
        reasons,
        distance: ngoProfile.address.coordinates ? 
          calculateDistance(
            ngoProfile.address.coordinates.lat,
            ngoProfile.address.coordinates.lng,
            donation.location.lat,
            donation.location.lng
          ) : null
      });
    }
  }

  // Sort by score descending
  return recommendations.sort((a, b) => b.score - a.score);
}

// Calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Mark recommendation as viewed
export const markRecommendationViewed = async (req, res) => {
  try {
    const { donationId } = req.params;
    const userId = req.user.id;

    const recommendation = await Recommendation.markAsViewed(userId, donationId);

    if (!recommendation) {
      return res.status(404).json({ message: "Recommendation not found" });
    }

    res.json({ message: "Recommendation marked as viewed" });

  } catch (err) {
    console.error("Error marking recommendation as viewed:", err);
    res.status(500).json({ message: "Error marking recommendation as viewed" });
  }
};

// Mark recommendation as clicked
export const markRecommendationClicked = async (req, res) => {
  try {
    const { donationId } = req.params;
    const userId = req.user.id;

    const recommendation = await Recommendation.findOne({
      user: userId,
      donation: donationId
    });

    if (!recommendation) {
      return res.status(404).json({ message: "Recommendation not found" });
    }

    await recommendation.markAsClicked();

    res.json({ message: "Recommendation marked as clicked" });

  } catch (err) {
    console.error("Error marking recommendation as clicked:", err);
    res.status(500).json({ message: "Error marking recommendation as clicked" });
  }
};

// Mark recommendation as claimed
export const markRecommendationClaimed = async (req, res) => {
  try {
    const { donationId } = req.params;
    const userId = req.user.id;

    const recommendation = await Recommendation.markAsClaimed(userId, donationId);

    if (!recommendation) {
      return res.status(404).json({ message: "Recommendation not found" });
    }

    res.json({ message: "Recommendation marked as claimed" });

  } catch (err) {
    console.error("Error marking recommendation as claimed:", err);
    res.status(500).json({ message: "Error marking recommendation as claimed" });
  }
};

// Dismiss recommendation
export const dismissRecommendation = async (req, res) => {
  try {
    const { donationId } = req.params;
    const userId = req.user.id;

    const recommendation = await Recommendation.findOne({
      user: userId,
      donation: donationId
    });

    if (!recommendation) {
      return res.status(404).json({ message: "Recommendation not found" });
    }

    await recommendation.markAsDismissed();

    res.json({ message: "Recommendation dismissed" });

  } catch (err) {
    console.error("Error dismissing recommendation:", err);
    res.status(500).json({ message: "Error dismissing recommendation" });
  }
};

// Add feedback to recommendation
export const addRecommendationFeedback = async (req, res) => {
  try {
    const { donationId } = req.params;
    const { rating, comments, helpful } = req.body;
    const userId = req.user.id;

    const recommendation = await Recommendation.findOne({
      user: userId,
      donation: donationId
    });

    if (!recommendation) {
      return res.status(404).json({ message: "Recommendation not found" });
    }

    await recommendation.addFeedback(rating, comments, helpful);

    res.json({ message: "Feedback added successfully" });

  } catch (err) {
    console.error("Error adding recommendation feedback:", err);
    res.status(500).json({ message: "Error adding recommendation feedback" });
  }
};

// Get recommendation statistics
export const getRecommendationStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const stats = await Recommendation.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          avgScore: { $avg: '$score' }
        }
      }
    ]);

    const algorithmStats = await Recommendation.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: '$algorithm',
          count: { $sum: 1 },
          avgScore: { $avg: '$score' }
        }
      }
    ]);

    const feedbackStats = await Recommendation.aggregate([
      { $match: { user: userId, 'feedback.rating': { $exists: true } } },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$feedback.rating' },
          totalFeedback: { $sum: 1 },
          helpfulCount: { $sum: { $cond: ['$feedback.helpful', 1, 0] } }
        }
      }
    ]);

    res.json({
      statusBreakdown: stats,
      algorithmBreakdown: algorithmStats,
      feedbackStats: feedbackStats[0] || {
        avgRating: 0,
        totalFeedback: 0,
        helpfulCount: 0
      }
    });

  } catch (err) {
    console.error("Error fetching recommendation stats:", err);
    res.status(500).json({ message: "Error fetching recommendation statistics" });
  }
};

// Refresh recommendations (force regeneration)
export const refreshRecommendations = async (req, res) => {
  try {
    const userId = req.user.id;

    // Delete existing recommendations
    await Recommendation.deleteMany({ user: userId, status: 'generated' });

    // Regenerate recommendations
    const recommendations = await getRecommendations(req, res);
    
    res.json({ 
      message: "Recommendations refreshed",
      count: recommendations.length 
    });

  } catch (err) {
    console.error("Error refreshing recommendations:", err);
    res.status(500).json({ message: "Error refreshing recommendations" });
  }
};















