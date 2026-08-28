const activityService = require('../services/activityService');

class ActivityController {
  /**
   * GET /api/activity
   */
  async getActivity(req, res) {
    try {
      const { limit = 50, skip = 0, action = null } = req.query;
      const activities = await activityService.getUserActivity(req.userId, {
        limit: Number(limit),
        skip: Number(skip),
        action
      });

      res.status(200).json({
        success: true,
        count: activities.length,
        activities
      });
    } catch (error) {
      console.error('getActivity error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch activity history.'
      });
    }
  }
}

module.exports = new ActivityController();
