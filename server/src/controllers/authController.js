const jwt = require('jsonwebtoken');
const config = require('../config/env');
const User = require('../models/User');
const GmailConnection = require('../models/GmailConnection');
const gmailService = require('../services/gmailService');
const activityService = require('../services/activityService');

class AuthController {
  /**
   * GET /api/auth/google
   * Returns Google OAuth URL or initiates redirect
   */
  async getGoogleAuthUrl(req, res) {
    try {
      if (!config.isGoogleConfigured()) {
        return res.status(200).json({
          success: true,
          configured: false,
          message: 'Google OAuth credentials not configured in .env. Use Demo Mode or supply credentials.'
        });
      }

      const state = Math.random().toString(36).substring(7);
      const url = gmailService.getAuthUrl(state);

      if (req.query.redirect === 'true') {
        return res.redirect(url);
      }

      res.status(200).json({
        success: true,
        configured: true,
        url
      });
    } catch (error) {
      console.error('Google Auth URL error:', error);
      res.status(500).json({
        success: false,
        message: 'Could not generate Google Auth URL.'
      });
    }
  }

  /**
   * GET /api/auth/google/callback
   * Google OAuth Callback
   */
  async handleGoogleCallback(req, res) {
    try {
      const { code, error } = req.query;

      if (error) {
        return res.redirect(`${config.CLIENT_URL}/login?error=${encodeURIComponent(error)}`);
      }

      if (!code) {
        return res.redirect(`${config.CLIENT_URL}/login?error=no_code`);
      }

      const { tokens, googleUser } = await gmailService.exchangeCodeForTokens(code);

      // Find or create User
      let user = await User.findOne({ googleId: googleUser.id });
      if (!user) {
        user = await User.create({
          googleId: googleUser.id,
          name: googleUser.name || 'Gmail User',
          email: googleUser.email,
          profilePicture: googleUser.picture || ''
        });
      } else {
        user.name = googleUser.name || user.name;
        user.profilePicture = googleUser.picture || user.profilePicture;
        await user.save();
      }

      // Upsert Gmail connection
      await GmailConnection.findOneAndUpdate(
        { userId: user._id },
        {
          userId: user._id,
          googleId: googleUser.id,
          email: googleUser.email,
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token || undefined,
          expiryDate: tokens.expiry_date ? new Date(tokens.expiry_date) : undefined,
          scopes: tokens.scope ? tokens.scope.split(' ') : []
        },
        { upsert: true, new: true }
      );

      // Issue JWT
      const token = jwt.sign(
        { userId: user._id, email: user.email, name: user.name },
        config.JWT_SECRET,
        { expiresIn: '7d' }
      );

      await activityService.logActivity(
        user._id,
        'EMAIL_READ',
        '',
        `User ${user.name} signed in via Google OAuth.`
      );

      // Redirect to frontend dashboard with token
      res.redirect(`${config.CLIENT_URL}/dashboard?token=${token}`);
    } catch (error) {
      console.error('Google Callback Error:', error);
      res.redirect(`${config.CLIENT_URL}/login?error=${encodeURIComponent(error.message)}`);
    }
  }

  /**
   * POST /api/auth/demo-login
   * Instant 1-click test login for immediate exploration
   */
  async demoLogin(req, res) {
    try {
      let user = await User.findOne({ email: 'aaron.bennyhin@example.com' });
      if (!user) {
        user = await User.create({
          googleId: 'demo-google-id-12345',
          name: 'Aaron Bennyhin',
          email: 'aaron.bennyhin@example.com',
          profilePicture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
        });
      }

      const token = jwt.sign(
        { userId: user._id, email: user.email, name: user.name, isDemo: true },
        config.JWT_SECRET,
        { expiresIn: '7d' }
      );

      await activityService.logActivity(
        user._id,
        'EMAIL_READ',
        '',
        'Signed in as Demo User.'
      );

      res.status(200).json({
        success: true,
        message: 'Signed in as Demo User',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          profilePicture: user.profilePicture,
          isDemo: true
        }
      });
    } catch (error) {
      console.error('Demo Login error:', error);
      res.status(500).json({ success: false, message: 'Could not sign in demo user.' });
    }
  }

  /**
   * GET /api/auth/me
   * Returns current authenticated user and Gmail status
   */
  async getCurrentUser(req, res) {
    try {
      const user = req.user;
      const connection = await GmailConnection.findOne({ userId: user._id });

      res.status(200).json({
        success: true,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          profilePicture: user.profilePicture,
          createdAt: user.createdAt
        },
        gmailConnection: connection ? connection.toSafeObject() : null,
        isGoogleConfigured: config.isGoogleConfigured(),
        isGeminiConfigured: config.isGeminiConfigured()
      });
    } catch (error) {
      console.error('Get Me error:', error);
      res.status(500).json({ success: false, message: 'Could not fetch user profile.' });
    }
  }

  /**
   * POST /api/auth/logout
   */
  async logout(req, res) {
    res.status(200).json({
      success: true,
      message: 'Logged out successfully.'
    });
  }

  /**
   * POST /api/auth/disconnect-gmail
   */
  async disconnectGmail(req, res) {
    try {
      await GmailConnection.findOneAndDelete({ userId: req.userId });
      res.status(200).json({
        success: true,
        message: 'Gmail disconnected successfully.'
      });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Failed to disconnect Gmail.' });
    }
  }
}

module.exports = new AuthController();
