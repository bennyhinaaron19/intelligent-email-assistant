const Activity = require('../models/Activity');

class ActivityService {
  async logActivity(userId, action, emailId = '', description, metadata = {}) {
    try {
      if (!userId || !action || !description) return null;
      const activity = await Activity.create({
        userId,
        action,
        emailId,
        description,
        metadata
      });
      return activity;
    } catch (error) {
      console.error('Error logging activity:', error.message);
      return null;
    }
  }

  async getUserActivity(userId, { limit = 50, skip = 0, action = null } = {}) {
    const filter = { userId };
    if (action && action !== 'ALL') {
      filter.action = action;
    }
    return await Activity.find(filter)
      .sort({ createdAt: -1 })
      .skip(Number(skip))
      .limit(Number(limit))
      .lean();
  }
}

module.exports = new ActivityService();
