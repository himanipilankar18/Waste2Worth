# Waste2Worth Database Schema

## Overview
This document describes the database schema for the Waste2Worth application, including all models and their relationships.

## Models

### 1. User Model
**File:** `models/user.js`
**Purpose:** Store user account information

**Fields:**
- `name` (String, required): User's full name
- `email` (String, required, unique): User's email address
- `password` (String, required): Hashed password
- `role` (String, enum): "donor", "ngo", "admin"
- `isVerified` (Boolean): Verification status
- `verificationDoc` (String): Path to uploaded verification document
- `timestamps`: createdAt, updatedAt

### 2. Donation Model
**File:** `models/donation.js`
**Purpose:** Store donation information

**Fields:**
- `donor` (ObjectId, ref: User): Reference to donor
- `title` (String, required): Donation title
- `description` (String): Donation description
- `category` (String, enum): "food", "clothing", "education", "healthcare", "medicine", "electronics", "furniture"
- `expiryDate` (Date): Expiry date for perishable items
- `quantity` (Number, required): Number of items
- `photos` (Array of Strings): Image URLs
- `location` (Object): Address and coordinates
- `status` (String, enum): "available", "claimed", "picked_up", "delivered", "cancelled"
- `claimedBy` (ObjectId, ref: User): NGO who claimed
- `claimDate` (Date): When donation was claimed
- `urgency` (String, enum): "low", "medium", "high"
- `tags` (Array of Strings): Additional categorization
- `condition` (String, enum): "excellent", "good", "fair", "poor"
- `proximityScore` (Number): Calculated distance score

**Virtuals:**
- `isExpired`: Check if donation has expired
- `isExpiringSoon`: Check if donation expires within 2 days
- `isUrgent`: Check if donation is urgent
- `daysUntilExpiry`: Days until expiry
- `isClaimable`: Check if donation can be claimed
- `urgencyScore`: Calculated urgency score (0-10)

### 3. Claim Model
**File:** `models/claim.js`
**Purpose:** Track NGO claims on donations

**Fields:**
- `donation` (ObjectId, ref: Donation): Reference to donation
- `ngo` (ObjectId, ref: User): NGO making the claim
- `donor` (ObjectId, ref: User): Original donor
- `status` (String, enum): "pending", "approved", "rejected", "picked_up", "delivered", "cancelled"
- `ngoNotes` (String): Notes from NGO
- `donorNotes` (String): Notes from donor
- `pickupScheduled` (Date): Scheduled pickup time
- `pickupAddress` (String): Pickup location
- `pickupContact` (Object): Contact information for pickup
- `claimedAt` (Date): When claim was made
- `approvedAt` (Date): When claim was approved
- `pickedUpAt` (Date): When item was picked up
- `deliveredAt` (Date): When item was delivered
- `cancelledAt` (Date): When claim was cancelled
- `cancellationReason` (String): Reason for cancellation
- `lastActivity` (Date): Last activity timestamp
- `distance` (Number): Distance from NGO to donation
- `urgency` (String, enum): "low", "medium", "high"

**Virtuals:**
- `isOverdue`: Check if pickup is overdue
- `daysSinceClaimed`: Days since claim was made
- `isUrgent`: Check if claim is urgent

### 4. NGO Profile Model
**File:** `models/ngoProfile.js`
**Purpose:** Extended information for NGO organizations

**Fields:**
- `user` (ObjectId, ref: User, unique): Reference to user account
- `organizationName` (String, required): Official organization name
- `description` (String): Organization description
- `website` (String): Organization website
- `phone` (String): Contact phone number
- `address` (Object): Complete address with coordinates
- `preferredCategories` (Array): Preferred donation categories
- `maxPickupDistance` (Number): Maximum pickup distance in km
- `operatingHours` (Object): Operating hours for each day
- `maxDailyPickups` (Number): Maximum daily pickups
- `preferredPickupTimes` (Array): Preferred pickup times
- `contactPreferences` (Object): Communication preferences
- `registrationNumber` (String): Official registration number
- `taxExemptionNumber` (String): Tax exemption number
- `licenseNumber` (String): License number
- `totalItemsReceived` (Number): Total items received
- `totalLivesImpacted` (Number): Total lives impacted
- `co2Saved` (Number): CO2 saved in kg
- `socialMedia` (Object): Social media links
- `additionalDocs` (Array): Additional documents
- `isActive` (Boolean): Organization active status
- `autoClaimEnabled` (Boolean): AI auto-claiming enabled
- `notificationSettings` (Object): Notification preferences

**Virtuals:**
- `fullAddress`: Complete formatted address
- `isOpenNow`: Check if organization is currently open
- `impactScore`: Calculated impact score

### 5. Notification Model
**File:** `models/notification.js`
**Purpose:** Store and manage notifications

**Fields:**
- `user` (ObjectId, ref: User): Notification recipient
- `type` (String, enum): Notification type
- `title` (String, required): Notification title
- `message` (String, required): Notification message
- `donation` (ObjectId, ref: Donation): Related donation
- `claim` (ObjectId, ref: Claim): Related claim
- `priority` (String, enum): "low", "medium", "high", "urgent"
- `channels` (Object): Delivery channels (inApp, email, sms, push)
- `status` (String, enum): "pending", "sent", "delivered", "read", "failed"
- `readAt` (Date): When notification was read
- `sentAt` (Date): When notification was sent
- `deliveredAt` (Date): When notification was delivered
- `failedAt` (Date): When notification failed
- `failureReason` (String): Reason for failure
- `actionUrl` (String): URL for notification action
- `actionData` (Mixed): Additional action data
- `expiresAt` (Date): Notification expiry
- `metadata` (Object): Additional metadata

**Virtuals:**
- `isRead`: Check if notification is read
- `isExpired`: Check if notification is expired
- `isUrgent`: Check if notification is urgent
- `ageInHours`: Age of notification in hours

### 6. Recommendation Model
**File:** `models/recommendation.js`
**Purpose:** Store AI-generated recommendations

**Fields:**
- `user` (ObjectId, ref: User): User receiving recommendation
- `donation` (ObjectId, ref: Donation): Recommended donation
- `score` (Number, 0-100): Recommendation score
- `reasons` (Array): Reasons for recommendation
- `algorithm` (String, enum): Algorithm used
- `modelVersion` (String): Model version
- `confidence` (Number, 0-1): Confidence level
- `status` (String, enum): "generated", "viewed", "clicked", "claimed", "dismissed", "expired"
- `viewedAt` (Date): When recommendation was viewed
- `clickedAt` (Date): When recommendation was clicked
- `claimedAt` (Date): When donation was claimed
- `dismissedAt` (Date): When recommendation was dismissed
- `expiresAt` (Date): Recommendation expiry
- `context` (Object): Context data used for recommendation
- `feedback` (Object): User feedback on recommendation

**Virtuals:**
- `isActive`: Check if recommendation is active
- `isExpired`: Check if recommendation is expired
- `ageInHours`: Age of recommendation in hours
- `priorityScore`: Calculated priority score

## Relationships

### User Relationships
- User → Donations (1:many)
- User → Claims (1:many)
- User → NGOProfile (1:1)
- User → Notifications (1:many)
- User → Recommendations (1:many)

### Donation Relationships
- Donation → User (donor) (many:1)
- Donation → Claims (1:many)
- Donation → Notifications (1:many)
- Donation → Recommendations (1:many)

### Claim Relationships
- Claim → Donation (many:1)
- Claim → User (NGO) (many:1)
- Claim → User (donor) (many:1)
- Claim → Notifications (1:many)

## Indexes

### Performance Indexes
- User: email (unique)
- Donation: donor, status, category, createdAt
- Claim: ngo, status, donation, createdAt
- NGOProfile: user (unique), coordinates (2dsphere)
- Notification: user, status, createdAt, expiresAt (TTL)
- Recommendation: user, status, score, expiresAt (TTL)

### Geospatial Indexes
- NGOProfile: coordinates (2dsphere) for location-based queries
- Donation: location coordinates for proximity searches

## Data Flow

1. **User Registration**: User → NGOProfile (if NGO)
2. **Donation Creation**: User → Donation
3. **Claim Process**: NGO → Claim → Donation (status update)
4. **Recommendations**: AI → Recommendation → User
5. **Notifications**: System → Notification → User
6. **Analytics**: Aggregated data from all models

## Security Considerations

- All passwords are hashed using bcrypt
- Sensitive documents are stored securely
- User verification is required for NGO operations
- TTL indexes automatically clean up expired data
- Proper validation on all input fields















