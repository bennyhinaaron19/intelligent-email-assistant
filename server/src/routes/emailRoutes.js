const express = require('express');
const router = express.Router();
const emailController = require('../controllers/emailController');
const authMiddleware = require('../middleware/authMiddleware');

// All email routes require authentication
router.use(authMiddleware);

router.get('/', (req, res) => emailController.getEmails(req, res));
router.get('/search', (req, res) => emailController.searchEmails(req, res));
router.post('/send', (req, res) => emailController.sendEmail(req, res));

router.get('/:id', (req, res) => emailController.getEmailById(req, res));
router.post('/:id/read', (req, res) => emailController.markRead(req, res));
router.post('/:id/unread', (req, res) => emailController.markUnread(req, res));
router.post('/:id/star', (req, res) => emailController.starEmail(req, res));
router.post('/:id/archive', (req, res) => emailController.archiveEmail(req, res));
router.delete('/:id', (req, res) => emailController.deleteEmail(req, res));
router.post('/:id/reply', (req, res) => emailController.replyToEmail(req, res));

module.exports = router;
