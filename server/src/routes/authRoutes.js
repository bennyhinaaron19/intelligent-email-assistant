const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/google', (req, res) => authController.getGoogleAuthUrl(req, res));
router.get('/google/callback', (req, res) => authController.handleGoogleCallback(req, res));
router.post('/demo-login', (req, res) => authController.demoLogin(req, res));
router.get('/me', authMiddleware, (req, res) => authController.getCurrentUser(req, res));
router.post('/logout', (req, res) => authController.logout(req, res));
router.post('/disconnect-gmail', authMiddleware, (req, res) => authController.disconnectGmail(req, res));

module.exports = router;
