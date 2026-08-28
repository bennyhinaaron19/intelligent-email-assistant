const gmailService = require('../services/gmailService');
const activityService = require('../services/activityService');

class EmailController {
  /**
   * GET /api/emails
   */
  async getEmails(req, res) {
    try {
      const { folder = 'INBOX', q = '', pageToken, maxResults = 25 } = req.query;
      const result = await gmailService.getInboxEmails(req.userId, {
        folder,
        query: q,
        pageToken,
        maxResults
      });
      res.status(200).json({
        success: true,
        ...result
      });
    } catch (error) {
      console.error('getEmails error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch emails.'
      });
    }
  }

  /**
   * GET /api/emails/search
   */
  async searchEmails(req, res) {
    try {
      const { q = '' } = req.query;
      const result = await gmailService.searchEmails(req.userId, q);
      res.status(200).json({
        success: true,
        ...result
      });
    } catch (error) {
      console.error('searchEmails error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to search emails.'
      });
    }
  }

  /**
   * GET /api/emails/:id
   */
  async getEmailById(req, res) {
    try {
      const { id } = req.params;
      const email = await gmailService.getEmailById(req.userId, id);

      // Auto mark as read on open if not already read
      if (!email.isRead) {
        await gmailService.markAsRead(req.userId, id);
        email.isRead = true;
        await activityService.logActivity(
          req.userId,
          'EMAIL_READ',
          id,
          `Opened email: "${email.subject}" from ${email.from.name || email.from.email}`
        );
      }

      res.status(200).json({
        success: true,
        email
      });
    } catch (error) {
      console.error('getEmailById error:', error);
      res.status(404).json({
        success: false,
        message: error.message || 'Email not found.'
      });
    }
  }

  /**
   * POST /api/emails/:id/read
   */
  async markRead(req, res) {
    try {
      const { id } = req.params;
      const result = await gmailService.markAsRead(req.userId, id);
      await activityService.logActivity(req.userId, 'EMAIL_READ', id, `Marked email as read.`);
      res.status(200).json(result);
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * POST /api/emails/:id/unread
   */
  async markUnread(req, res) {
    try {
      const { id } = req.params;
      const result = await gmailService.markAsUnread(req.userId, id);
      await activityService.logActivity(req.userId, 'EMAIL_UNREAD', id, `Marked email as unread.`);
      res.status(200).json(result);
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * POST /api/emails/:id/star
   */
  async starEmail(req, res) {
    try {
      const { id } = req.params;
      const { isStarred = true } = req.body;
      const result = await gmailService.starEmail(req.userId, id, isStarred);
      await activityService.logActivity(
        req.userId,
        isStarred ? 'EMAIL_STARRED' : 'EMAIL_UNSTARRED',
        id,
        isStarred ? 'Starred email.' : 'Removed star from email.'
      );
      res.status(200).json(result);
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * POST /api/emails/:id/archive
   */
  async archiveEmail(req, res) {
    try {
      const { id } = req.params;
      const result = await gmailService.archiveEmail(req.userId, id);
      await activityService.logActivity(req.userId, 'EMAIL_ARCHIVED', id, `Archived email.`);
      res.status(200).json(result);
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * DELETE /api/emails/:id
   */
  async deleteEmail(req, res) {
    try {
      const { id } = req.params;
      const result = await gmailService.deleteEmail(req.userId, id);
      await activityService.logActivity(req.userId, 'EMAIL_DELETED', id, `Moved email to trash.`);
      res.status(200).json(result);
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * POST /api/emails/send
   */
  async sendEmail(req, res) {
    try {
      const { to, cc, bcc, subject, message } = req.body;
      if (!to || !subject || !message) {
        return res.status(400).json({
          success: false,
          message: 'Recipient (To), Subject, and Message body are required.'
        });
      }

      const result = await gmailService.sendEmail(req.userId, { to, cc, bcc, subject, message });
      await activityService.logActivity(
        req.userId,
        'EMAIL_SENT',
        result.messageId,
        `Sent email to ${Array.isArray(to) ? to.join(', ') : to} with subject: "${subject}"`
      );

      res.status(201).json(result);
    } catch (error) {
      console.error('sendEmail error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'The email could not be sent. Please check the recipient and try again.'
      });
    }
  }

  /**
   * POST /api/emails/:id/reply
   */
  async replyToEmail(req, res) {
    try {
      const { id } = req.params;
      const { message, threadId } = req.body;

      if (!message || !message.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Reply message body cannot be empty.'
        });
      }

      const result = await gmailService.replyToEmail(req.userId, id, { message, threadId });
      await activityService.logActivity(
        req.userId,
        'EMAIL_REPLIED',
        id,
        `Replied to email thread.`
      );

      res.status(200).json(result);
    } catch (error) {
      console.error('replyToEmail error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to send reply.'
      });
    }
  }
}

module.exports = new EmailController();
