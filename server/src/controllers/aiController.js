const aiService = require('../services/aiService');
const activityService = require('../services/activityService');

class AIController {
  /**
   * POST /api/ai/summarize
   */
  async summarize(req, res) {
    try {
      const { emailId, subject, sender, body } = req.body;

      if (!body && !subject) {
        return res.status(400).json({
          success: false,
          message: 'Email subject or body is required for summarization.'
        });
      }

      const result = await aiService.summarizeEmail({ subject, sender, body });

      await activityService.logActivity(
        req.userId,
        'AI_SUMMARY',
        emailId || '',
        `AI generated summary for email: "${subject || '(No Subject)'}"`
      );

      res.status(200).json(result);
    } catch (error) {
      console.error('AI summarize controller error:', error);
      res.status(500).json({
        success: false,
        message: "We couldn't generate the AI response. Please try again."
      });
    }
  }

  /**
   * POST /api/ai/generate-reply
   */
  async generateReply(req, res) {
    try {
      const { emailId, subject, sender, body, tone = 'professional', userInstructions = '' } = req.body;

      if (!body && !subject) {
        return res.status(400).json({
          success: false,
          message: 'Email subject or body is required to generate a reply.'
        });
      }

      const result = await aiService.generateReply({
        subject,
        sender,
        body,
        tone,
        userInstructions,
        userProfile: req.user
      });

      await activityService.logActivity(
        req.userId,
        'AI_REPLY',
        emailId || '',
        `AI drafted a ${tone} reply for email: "${subject || '(No Subject)'}"`
      );

      res.status(200).json(result);
    } catch (error) {
      console.error('AI generate reply controller error:', error);
      res.status(500).json({
        success: false,
        message: "We couldn't generate the AI response. Please try again."
      });
    }
  }
}

module.exports = new AIController();
