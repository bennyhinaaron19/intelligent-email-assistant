const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const authMiddleware = require('../middleware/authMiddleware');

// All AI routes require authentication
router.use(authMiddleware);

router.post('/summarize', (req, res) => aiController.summarize(req, res));
router.post('/generate-reply', (req, res) => aiController.generateReply(req, res));

module.exports = router;
