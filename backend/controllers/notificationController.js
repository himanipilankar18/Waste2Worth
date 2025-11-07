import Notification from "../models/notification.js";
import User from "../models/user.js";

// Get user notifications
export const getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      status = 'all', 
      type, 
      priority, 
      page = 1, 
      limit = 20 
    } = req.query;

    let query = { user: userId };

    // Filter by status
    if (status !== 'all') {
      if (status === 'unread') {
        query.status = { $in: ['pending', 'sent', 'delivered'] };
      } else {
        query.status = status;
      }
    }

    // Filter by type
    if (type) {
      query.type = type;
    }

    // Filter by priority
    if (priority) {
      query.priority = priority;
    }

    const notifications = await Notification.find(query)
      .populate('donation', 'title category photos')
      .populate('claim', 'status pickupScheduled')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.countDocuments({
      user: userId,
      status: { $in: ['pending', 'sent', 'delivered'] }
    });

    res.json({
      notifications,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
      unreadCount
    });

  } catch (err) {
    console.error("Error fetching notifications:", err);
    res.status(500).json({ message: "Error fetching notifications" });
  }
};

// Mark notification as read
export const markAsRead = async (req, res) => {
  try {
    const notificationId = req.params.id;
    const userId = req.user.id;

    const notification = await Notification.findOne({
      _id: notificationId,
      user: userId
    });

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    await notification.markAsRead();

    res.json({ message: "Notification marked as read" });

  } catch (err) {
    console.error("Error marking notification as read:", err);
    res.status(500).json({ message: "Error marking notification as read" });
  }
};

// Mark all notifications as read
export const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;

    await Notification.updateMany(
      { 
        user: userId,
        status: { $in: ['pending', 'sent', 'delivered'] }
      },
      { 
        status: 'read',
        readAt: new Date()
      }
    );

    res.json({ message: "All notifications marked as read" });

  } catch (err) {
    console.error("Error marking all notifications as read:", err);
    res.status(500).json({ message: "Error marking all notifications as read" });
  }
};

// Delete notification
export const deleteNotification = async (req, res) => {
  try {
    const notificationId = req.params.id;
    const userId = req.user.id;

    const notification = await Notification.findOneAndDelete({
      _id: notificationId,
      user: userId
    });

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.json({ message: "Notification deleted" });

  } catch (err) {
    console.error("Error deleting notification:", err);
    res.status(500).json({ message: "Error deleting notification" });
  }
};

// Delete all notifications
export const deleteAllNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status } = req.query;

    let query = { user: userId };
    if (status) {
      query.status = status;
    }

    await Notification.deleteMany(query);

    res.json({ message: "Notifications deleted" });

  } catch (err) {
    console.error("Error deleting notifications:", err);
    res.status(500).json({ message: "Error deleting notifications" });
  }
};

// Get notification statistics
export const getNotificationStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const stats = await Notification.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const typeStats = await Notification.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      }
    ]);

    const priorityStats = await Notification.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 }
        }
      }
    ]);

    const unreadCount = await Notification.countDocuments({
      user: userId,
      status: { $in: ['pending', 'sent', 'delivered'] }
    });

    res.json({
      statusBreakdown: stats,
      typeBreakdown: typeStats,
      priorityBreakdown: priorityStats,
      unreadCount
    });

  } catch (err) {
    console.error("Error fetching notification stats:", err);
    res.status(500).json({ message: "Error fetching notification statistics" });
  }
};

// Create notification (admin/system use)
export const createNotification = async (req, res) => {
  try {
    const { 
      userId, 
      type, 
      title, 
      message, 
      priority = 'medium',
      channels = {},
      actionUrl,
      actionData,
      metadata = {}
    } = req.body;

    // Validate required fields
    if (!userId || !type || !title || !message) {
      return res.status(400).json({ 
        message: "userId, type, title, and message are required" 
      });
    }

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const notification = await Notification.createForUser(
      userId,
      type,
      title,
      message,
      {
        priority,
        channels,
        actionUrl,
        actionData,
        metadata
      }
    );

    res.status(201).json(notification);

  } catch (err) {
    console.error("Error creating notification:", err);
    res.status(500).json({ message: "Error creating notification" });
  }
};

// Create bulk notifications
export const createBulkNotifications = async (req, res) => {
  try {
    const { 
      userIds, 
      type, 
      title, 
      message, 
      priority = 'medium',
      channels = {},
      actionUrl,
      actionData,
      metadata = {}
    } = req.body;

    // Validate required fields
    if (!userIds || !Array.isArray(userIds) || !type || !title || !message) {
      return res.status(400).json({ 
        message: "userIds (array), type, title, and message are required" 
      });
    }

    // Check if users exist
    const users = await User.find({ _id: { $in: userIds } });
    if (users.length !== userIds.length) {
      return res.status(400).json({ message: "Some users not found" });
    }

    const notifications = await Notification.createBulkForUsers(
      userIds,
      type,
      title,
      message,
      {
        priority,
        channels,
        actionUrl,
        actionData,
        metadata
      }
    );

    res.status(201).json({
      message: "Bulk notifications created",
      count: notifications.length
    });

  } catch (err) {
    console.error("Error creating bulk notifications:", err);
    res.status(500).json({ message: "Error creating bulk notifications" });
  }
};

// Update notification preferences
export const updateNotificationPreferences = async (req, res) => {
  try {
    const userId = req.user.id;
    const { preferences } = req.body;

    // This would typically update user preferences
    // For now, we'll just return success
    res.json({ 
      message: "Notification preferences updated",
      preferences 
    });

  } catch (err) {
    console.error("Error updating notification preferences:", err);
    res.status(500).json({ message: "Error updating notification preferences" });
  }
};

// Get notification preferences
export const getNotificationPreferences = async (req, res) => {
  try {
    const userId = req.user.id;

    // This would typically fetch from user preferences
    // For now, return default preferences
    const preferences = {
      newDonations: true,
      urgentItems: true,
      claimUpdates: true,
      weeklyReport: true,
      email: true,
      sms: false,
      push: true
    };

    res.json(preferences);

  } catch (err) {
    console.error("Error fetching notification preferences:", err);
    res.status(500).json({ message: "Error fetching notification preferences" });
  }
};















