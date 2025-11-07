// API Service Functions - Centralized API calls
const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080';




// Generic API call function
const apiCall = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const config: RequestInit = {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`API call failed for ${endpoint}:`, error);
    throw error;
  }
};

// Auth API calls
export const authAPI = {
  // Login user
  login: async (data: { email: string; password: string }) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      credentials: "include", // ✅ Allows cookie storage
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(result.message || "Login failed");
    }

    return result;
  },
  // Get current user
  getMe: () => apiCall('/auth/me'),

  // Get user profile with reviews
  getProfile: () => apiCall('/auth/profile'),

  // Logout (if you add this endpoint)
  logout: () => apiCall('/auth/logout', { method: 'POST' }),
};

// Donation API calls
export const donationAPI = {
  getAllDonations: () => apiCall("/api/donations"),
  getMyDonations: () => apiCall("/api/donations/mine"),
  getDonationById: (id: string) => apiCall(`/api/donations/${id}`),

  createDonation: (data: FormData) =>
    fetch(`${API_BASE_URL}/api/donations`, {
      method: "POST",
      credentials: "include",
      body: data,
    }),

  updateDonation: (id: string, data: FormData) =>
    fetch(`${API_BASE_URL}/api/donations/${id}`, {
      method: "PUT",
      credentials: "include",
      body: data,
    }),

  deleteDonation: (id: string) =>
    apiCall(`/api/donations/${id}`, { method: "DELETE" }),

  // ✅ NGO Proof Upload APIs (Fixed endpoints)
  confirmPickup: (donationId: string, files: File[]) => {
    const form = new FormData();
    files.forEach((f) => form.append("proofs", f));
    return fetch(`${API_BASE_URL}/api/donations/${donationId}/pickup-proof`, {
      method: "POST",
      credentials: "include",
      body: form,
    }).then(async (r) => {
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || "Failed to confirm pickup");
      return r.json();
    });
  },

  confirmDelivery: (donationId: string, files: File[]) => {
    const form = new FormData();
    files.forEach((f) => form.append("proofs", f));
    return fetch(`${API_BASE_URL}/api/donations/${donationId}/delivery-proof`, {
      method: "POST",
      credentials: "include",
      body: form,
    }).then(async (r) => {
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || "Failed to confirm delivery");
      return r.json();
    });
  },

  // ✅ New: Get proof images (for donor/admin)
  getProofs: (donationId: string) =>
    apiCall(`/api/donations/${donationId}/proofs`),

  // ✅ New: Submit rating and comment for pickup
  submitPickupRating: (donationId: string, rating: number, comment?: string) =>
    apiCall(`/api/donations/${donationId}/pickup`, {
      method: 'PUT',
      body: JSON.stringify({ rating, comment }),
    }),
};
// Claim API calls (placeholder for when routes are implemented)
export const claimAPI = {
  // Create claim
  createClaim: (data: any) => apiCall('/api/claims', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // Get my claims
  getMyClaims: (params?: { status?: string; page?: number; limit?: number }) => {
    const queryParams = new URLSearchParams();
    if (params?.status) queryParams.append('status', params.status);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const query = queryParams.toString();
    return apiCall(`/api/claims${query ? `?${query}` : ''}`);
  },

  // Get claim by ID
  getClaimById: (id: string) => apiCall(`/api/claims/${id}`),

  // Update claim
  updateClaim: (id: string, data: any) => apiCall(`/api/claims/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  // Update claim status
  updateClaimStatus: (id: string, data: any) => apiCall(`/api/claims/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  // Cancel claim
  cancelClaim: (id: string, data?: any) => apiCall(`/api/claims/${id}`, {
    method: 'DELETE',
    body: data ? JSON.stringify(data) : undefined,
  }),

  // Get claim statistics
  getClaimStats: () => apiCall('/api/claims/stats'),
};

// NGO API calls (placeholder for when routes are implemented)
export const ngoAPI = {
  // Get NGO profile
  getProfile: () => apiCall('/api/ngo/profile'),

  // Create/update NGO profile
  createOrUpdateProfile: (data: any) => apiCall('/api/ngo/profile', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // Get public NGO profile
  getPublicProfile: (id: string) => apiCall(`/api/ngo/${id}/public`),

  // Update preferences
  updatePreferences: (data: any) => apiCall('/api/ngo/profile/preferences', {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  // Get analytics
  getAnalytics: (period?: string) => {
    const query = period ? `?period=${period}` : '';
    return apiCall(`/api/ngo/profile/analytics${query}`);
  },

  // Search NGOs
  searchNGOs: (params?: { category?: string; location?: string; maxDistance?: number; page?: number; limit?: number }) => {
    const queryParams = new URLSearchParams();
    if (params?.category) queryParams.append('category', params.category);
    if (params?.location) queryParams.append('location', params.location);
    if (params?.maxDistance) queryParams.append('maxDistance', params.maxDistance.toString());
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const query = queryParams.toString();
    return apiCall(`/api/ngo/search${query ? `?${query}` : ''}`);
  },

  // Get nearby donations
  getNearbyDonations: (params?: { maxDistance?: number; category?: string; urgency?: string }) => {
    const queryParams = new URLSearchParams();
    if (params?.maxDistance) queryParams.append('maxDistance', params.maxDistance.toString());
    if (params?.category) queryParams.append('category', params.category);
    if (params?.urgency) queryParams.append('urgency', params.urgency);

    const query = queryParams.toString();
    return apiCall(`/api/ngo/profile/nearby${query ? `?${query}` : ''}`);
  },

  // Update impact metrics
  updateImpactMetrics: (data: any) => apiCall('/api/ngo/profile/impact', {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
};

// Notification API calls (placeholder for when routes are implemented)
export const notificationAPI = {
  // Get notifications
  getNotifications: (params?: { status?: string; type?: string; priority?: string; page?: number; limit?: number }) => {
    const queryParams = new URLSearchParams();
    if (params?.status) queryParams.append('status', params.status);
    if (params?.type) queryParams.append('type', params.type);
    if (params?.priority) queryParams.append('priority', params.priority);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const query = queryParams.toString();
    return apiCall(`/api/notifications${query ? `?${query}` : ''}`);
  },

  // Mark as read
  markAsRead: (id: string) => apiCall(`/api/notifications/${id}/read`, { method: 'PUT' }),

  // Mark all as read
  markAllAsRead: () => apiCall('/api/notifications/read-all', { method: 'PUT' }),

  // Delete notification
  deleteNotification: (id: string) => apiCall(`/api/notifications/${id}`, { method: 'DELETE' }),

  // Delete all notifications
  deleteAllNotifications: (status?: string) => {
    const query = status ? `?status=${status}` : '';
    return apiCall(`/api/notifications${query}`, { method: 'DELETE' });
  },

  // Get notification statistics
  getNotificationStats: () => apiCall('/api/notifications/stats'),

  // Update preferences
  updatePreferences: (data: any) => apiCall('/api/notifications/preferences', {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  // Get preferences
  getPreferences: () => apiCall('/api/notifications/preferences'),
};

// Recommendation API calls (placeholder for when routes are implemented)
export const recommendationAPI = {
  // Get recommendations
  getRecommendations: (params?: { limit?: number; category?: string; urgency?: string }) => {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.category) queryParams.append('category', params.category);
    if (params?.urgency) queryParams.append('urgency', params.urgency);

    const query = queryParams.toString();
    return apiCall(`/api/recommendations${query ? `?${query}` : ''}`);
  },

  // Mark as viewed
  markAsViewed: (donationId: string) => apiCall(`/api/recommendations/${donationId}/viewed`, { method: 'PUT' }),

  // Mark as clicked
  markAsClicked: (donationId: string) => apiCall(`/api/recommendations/${donationId}/clicked`, { method: 'PUT' }),

  // Mark as claimed
  markAsClaimed: (donationId: string) => apiCall(`/api/recommendations/${donationId}/claimed`, { method: 'PUT' }),

  // Dismiss recommendation
  dismissRecommendation: (donationId: string) => apiCall(`/api/recommendations/${donationId}/dismiss`, { method: 'PUT' }),

  // Add feedback
  addFeedback: (donationId: string, data: any) => apiCall(`/api/recommendations/${donationId}/feedback`, {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // Get recommendation statistics
  getRecommendationStats: () => apiCall('/api/recommendations/stats'),

  // Refresh recommendations
  refreshRecommendations: () => apiCall('/api/recommendations/refresh', { method: 'POST' }),
};

// Analytics API calls (placeholder for when routes are implemented)
export const analyticsAPI = {
  // Get platform statistics
  getPlatformStats: () => apiCall('/api/analytics/platform'),

  // Get user statistics
  getUserStats: () => apiCall('/api/analytics/user'),

  // Get donation trends
  getDonationTrends: (period?: string) => {
    const query = period ? `?period=${period}` : '';
    return apiCall(`/api/analytics/donations/trends${query}`);
  },

  // Get category distribution
  getCategoryDistribution: () => apiCall('/api/analytics/donations/categories'),

  // Get impact metrics
  getImpactMetrics: () => apiCall('/api/analytics/impact'),
};

// Admin API calls
export const adminAPI = {
  // Get dashboard statistics
  getDashboardStats: () => apiCall('/api/admin/dashboard'),

  // Get pending NGOs
  getPendingNGOs: () => apiCall('/api/admin/ngos/pending'),

  // Approve NGO
  approveNGO: (ngoId: string) => apiCall(`/api/admin/ngos/${ngoId}/approve`, { method: 'POST' }),

  // Get all donations
  getAllDonations: () => apiCall('/api/admin/donations'),

  // Get all claims
  getAllClaims: () => apiCall('/api/admin/claims'),

  // Get reports
  getReports: () => apiCall('/api/admin/reports'),

  // Disable donor
  disableDonor: (donorId: string) => apiCall(`/api/admin/donor-disable/${donorId}/approve`, { method: 'POST' }),

  // Get analytics
  getAnalytics: (params?: { startDate?: string; endDate?: string; category?: string; role?: string }) => {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.category) queryParams.append('category', params.category);
    if (params?.role) queryParams.append('role', params.role);

    const query = queryParams.toString();
    return apiCall(`/api/admin/analytics${query ? `?${query}` : ''}`);
  },

  // Get impact reports
  getImpactReports: () => apiCall('/api/admin/impact'),
};

// Feedback API calls
export const feedbackAPI = {
  // Create feedback
  create: (data: { donationId: string; message: string }) => apiCall('/api/feedback', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // Get feedback for a donation
  getByDonation: (donationId: string) => apiCall(`/api/feedback/donation/${donationId}`),
};

// Report API calls
export const reportAPI = {
  // Create report
  create: (data: { donationId: string; reason: string }) => apiCall('/api/reports', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // Get all reports (admin)
  getAll: () => apiCall('/api/reports'),

  // Get reports for a donor (admin)
  getByDonor: (donorId: string) => apiCall(`/api/reports/donor/${donorId}`),
};

export default {
  auth: authAPI,
  donation: donationAPI,
  claim: claimAPI,
  ngo: ngoAPI,
  notification: notificationAPI,
  recommendation: recommendationAPI,
  analytics: analyticsAPI,
  admin: adminAPI,
  feedback: feedbackAPI,
  report: reportAPI,
};
