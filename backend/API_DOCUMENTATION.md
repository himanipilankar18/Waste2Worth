# Waste2Worth API Documentation

## Overview
This document describes all the API endpoints for the Waste2Worth application, including the new NGO features.

## Base URL
- Development: `http://localhost:8080`
- Production: `https://your-domain.com`

## Authentication
All protected routes require a valid JWT token sent via httpOnly cookie.

## API Endpoints

### 🔐 Authentication Routes (`/auth`)

#### POST `/auth/register`
Register a new user
- **Body**: `{ name, email, password, role, verificationDoc? }`
- **Response**: `{ message, user }`

#### POST `/auth/login`
Login user
- **Body**: `{ email, password }`
- **Response**: `{ user }`

#### GET `/auth/me`
Get current user info
- **Headers**: Cookie with JWT token
- **Response**: `{ id, name, email, role, isVerified }`

---

### 📦 Donation Routes (`/api/donations`)

#### POST `/api/donations`
Create new donation
- **Headers**: Cookie with JWT token
- **Body**: `{ title, description, category, quantity, location, expiryDate?, photos }`
- **Response**: `{ donation }`

#### GET `/api/donations`
Get all donations
- **Response**: `[{ donation }]`

#### GET `/api/donations/mine`
Get user's donations
- **Headers**: Cookie with JWT token
- **Response**: `[{ donation }]`

#### GET `/api/donations/:id`
Get donation by ID
- **Response**: `{ donation }`

#### PUT `/api/donations/:id`
Update donation
- **Headers**: Cookie with JWT token
- **Body**: `{ title?, description?, category?, quantity?, location?, status? }`
- **Response**: `{ donation }`

#### DELETE `/api/donations/:id`
Delete donation
- **Headers**: Cookie with JWT token
- **Response**: `{ message }`

---

### 🏢 Claim Routes (`/api/claims`)

#### POST `/api/claims`
Create new claim
- **Headers**: Cookie with JWT token (NGO required)
- **Body**: `{ donationId, ngoNotes?, pickupScheduled?, pickupAddress?, pickupContact? }`
- **Response**: `{ claim }`

#### GET `/api/claims`
Get NGO's claims
- **Headers**: Cookie with JWT token
- **Query**: `?status=pending&page=1&limit=10`
- **Response**: `{ claims, totalPages, currentPage, total }`

#### GET `/api/claims/stats`
Get claim statistics
- **Headers**: Cookie with JWT token
- **Response**: `{ totalClaims, pendingClaims, approvedClaims, deliveredClaims, statusBreakdown }`

#### GET `/api/claims/:id`
Get specific claim
- **Headers**: Cookie with JWT token
- **Response**: `{ claim }`

#### PUT `/api/claims/:id`
Update claim details
- **Headers**: Cookie with JWT token
- **Body**: `{ ngoNotes?, pickupScheduled?, pickupAddress?, pickupContact? }`
- **Response**: `{ claim }`

#### PUT `/api/claims/:id/status`
Update claim status (donor only)
- **Headers**: Cookie with JWT token
- **Body**: `{ status, donorNotes?, cancellationReason? }`
- **Response**: `{ claim }`

#### DELETE `/api/claims/:id`
Cancel claim
- **Headers**: Cookie with JWT token
- **Body**: `{ cancellationReason? }`
- **Response**: `{ message }`

---

### 🏢 NGO Routes (`/api/ngo`)

#### POST `/api/ngo/profile`
Create/update NGO profile
- **Headers**: Cookie with JWT token (NGO required)
- **Body**: `{ organizationName, description, website?, phone?, address, preferredCategories, maxPickupDistance?, operatingHours?, maxDailyPickups?, preferredPickupTimes?, contactPreferences?, notificationSettings? }`
- **Response**: `{ profile }`

#### GET `/api/ngo/profile`
Get NGO profile
- **Headers**: Cookie with JWT token
- **Response**: `{ profile }`

#### GET `/api/ngo/:id/public`
Get public NGO profile
- **Response**: `{ organizationName, description, website, address, preferredCategories, totalItemsReceived, totalLivesImpacted, co2Saved, impactScore, isVerified, isActive }`

#### PUT `/api/ngo/profile/preferences`
Update NGO preferences
- **Headers**: Cookie with JWT token
- **Body**: `{ preferredCategories?, maxPickupDistance?, maxDailyPickups?, preferredPickupTimes?, contactPreferences?, notificationSettings? }`
- **Response**: `{ profile }`

#### GET `/api/ngo/profile/analytics`
Get NGO analytics
- **Headers**: Cookie with JWT token
- **Query**: `?period=30d`
- **Response**: `{ period, totalClaims, claimBreakdown, categoryBreakdown, monthlyTrends, profileStats }`

#### GET `/api/ngo/search`
Search NGOs
- **Query**: `?category=food&location=lat,lng&maxDistance=50&page=1&limit=10`
- **Response**: `{ ngos, totalPages, currentPage, total }`

#### GET `/api/ngo/profile/nearby`
Get nearby donations
- **Headers**: Cookie with JWT token
- **Query**: `?maxDistance=50&category=food&urgency=high`
- **Response**: `[{ donation }]`

#### PUT `/api/ngo/profile/impact`
Update impact metrics
- **Headers**: Cookie with JWT token
- **Body**: `{ itemsReceived?, livesImpacted?, co2Saved? }`
- **Response**: `{ totalItemsReceived, totalLivesImpacted, co2Saved, impactScore }`

---

### 🔔 Notification Routes (`/api/notifications`)

#### GET `/api/notifications`
Get user notifications
- **Headers**: Cookie with JWT token
- **Query**: `?status=unread&type=new_donation&priority=high&page=1&limit=20`
- **Response**: `{ notifications, totalPages, currentPage, total, unreadCount }`

#### GET `/api/notifications/stats`
Get notification statistics
- **Headers**: Cookie with JWT token
- **Response**: `{ statusBreakdown, typeBreakdown, priorityBreakdown, unreadCount }`

#### GET `/api/notifications/preferences`
Get notification preferences
- **Headers**: Cookie with JWT token
- **Response**: `{ newDonations, urgentItems, claimUpdates, weeklyReport, email, sms, push }`

#### PUT `/api/notifications/preferences`
Update notification preferences
- **Headers**: Cookie with JWT token
- **Body**: `{ preferences }`
- **Response**: `{ message, preferences }`

#### PUT `/api/notifications/:id/read`
Mark notification as read
- **Headers**: Cookie with JWT token
- **Response**: `{ message }`

#### PUT `/api/notifications/read-all`
Mark all notifications as read
- **Headers**: Cookie with JWT token
- **Response**: `{ message }`

#### DELETE `/api/notifications/:id`
Delete notification
- **Headers**: Cookie with JWT token
- **Response**: `{ message }`

#### DELETE `/api/notifications`
Delete all notifications
- **Headers**: Cookie with JWT token
- **Query**: `?status=read`
- **Response**: `{ message }`

#### POST `/api/notifications`
Create notification (admin/system)
- **Headers**: Cookie with JWT token
- **Body**: `{ userId, type, title, message, priority?, channels?, actionUrl?, actionData?, metadata? }`
- **Response**: `{ notification }`

#### POST `/api/notifications/bulk`
Create bulk notifications (admin/system)
- **Headers**: Cookie with JWT token
- **Body**: `{ userIds, type, title, message, priority?, channels?, actionUrl?, actionData?, metadata? }`
- **Response**: `{ message, count }`

---

### 🤖 Recommendation Routes (`/api/recommendations`)

#### GET `/api/recommendations`
Get AI recommendations
- **Headers**: Cookie with JWT token
- **Query**: `?limit=10&category=food&urgency=high`
- **Response**: `[{ recommendation }]`

#### GET `/api/recommendations/stats`
Get recommendation statistics
- **Headers**: Cookie with JWT token
- **Response**: `{ statusBreakdown, algorithmBreakdown, feedbackStats }`

#### POST `/api/recommendations/refresh`
Refresh recommendations
- **Headers**: Cookie with JWT token
- **Response**: `{ message, count }`

#### PUT `/api/recommendations/:donationId/viewed`
Mark recommendation as viewed
- **Headers**: Cookie with JWT token
- **Response**: `{ message }`

#### PUT `/api/recommendations/:donationId/clicked`
Mark recommendation as clicked
- **Headers**: Cookie with JWT token
- **Response**: `{ message }`

#### PUT `/api/recommendations/:donationId/claimed`
Mark recommendation as claimed
- **Headers**: Cookie with JWT token
- **Response**: `{ message }`

#### PUT `/api/recommendations/:donationId/dismiss`
Dismiss recommendation
- **Headers**: Cookie with JWT token
- **Response**: `{ message }`

#### POST `/api/recommendations/:donationId/feedback`
Add feedback to recommendation
- **Headers**: Cookie with JWT token
- **Body**: `{ rating, comments?, helpful? }`
- **Response**: `{ message }`

---

## Data Models

### User
```javascript
{
  id: String,
  name: String,
  email: String,
  role: "donor" | "ngo" | "admin",
  isVerified: Boolean
}
```

### Donation
```javascript
{
  id: String,
  donor: User,
  title: String,
  description: String,
  category: "food" | "clothing" | "education" | "healthcare" | "medicine" | "electronics" | "furniture",
  quantity: Number,
  photos: [String],
  location: {
    address: String,
    lat: Number,
    lng: Number
  },
  status: "available" | "claimed" | "picked_up" | "delivered" | "cancelled",
  urgency: "low" | "medium" | "high",
  expiryDate: Date,
  claimedBy: User,
  claimDate: Date,
  tags: [String],
  condition: "excellent" | "good" | "fair" | "poor"
}
```

### Claim
```javascript
{
  id: String,
  donation: Donation,
  ngo: User,
  donor: User,
  status: "pending" | "approved" | "rejected" | "picked_up" | "delivered" | "cancelled",
  ngoNotes: String,
  donorNotes: String,
  pickupScheduled: Date,
  pickupAddress: String,
  pickupContact: {
    name: String,
    phone: String,
    email: String
  },
  claimedAt: Date,
  approvedAt: Date,
  pickedUpAt: Date,
  deliveredAt: Date,
  cancelledAt: Date,
  cancellationReason: String,
  distance: Number,
  urgency: "low" | "medium" | "high"
}
```

### NGO Profile
```javascript
{
  id: String,
  user: User,
  organizationName: String,
  description: String,
  website: String,
  phone: String,
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  preferredCategories: [String],
  maxPickupDistance: Number,
  operatingHours: Object,
  maxDailyPickups: Number,
  preferredPickupTimes: [String],
  contactPreferences: Object,
  totalItemsReceived: Number,
  totalLivesImpacted: Number,
  co2Saved: Number,
  impactScore: Number,
  isActive: Boolean,
  notificationSettings: Object
}
```

### Notification
```javascript
{
  id: String,
  user: User,
  type: String,
  title: String,
  message: String,
  donation: Donation,
  claim: Claim,
  priority: "low" | "medium" | "high" | "urgent",
  channels: {
    inApp: Boolean,
    email: Boolean,
    sms: Boolean,
    push: Boolean
  },
  status: "pending" | "sent" | "delivered" | "read" | "failed",
  actionUrl: String,
  actionData: Object,
  expiresAt: Date
}
```

### Recommendation
```javascript
{
  id: String,
  user: User,
  donation: Donation,
  score: Number,
  reasons: [String],
  algorithm: "collaborative" | "content_based" | "hybrid" | "ml_model",
  confidence: Number,
  status: "generated" | "viewed" | "clicked" | "claimed" | "dismissed" | "expired",
  context: Object,
  feedback: {
    rating: Number,
    comments: String,
    helpful: Boolean
  }
}
```

## Error Responses

All error responses follow this format:
```javascript
{
  message: String,
  errors?: [String],
  code?: String
}
```

## Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Rate Limiting

- General API: 100 requests per minute per user
- File uploads: 10 requests per minute per user
- Notifications: 50 requests per minute per user

## WebSocket Events (Future)

- `new_donation` - New donation available
- `donation_claimed` - Donation claimed
- `claim_approved` - Claim approved
- `pickup_reminder` - Pickup reminder
- `donation_expiring` - Donation expiring soon















