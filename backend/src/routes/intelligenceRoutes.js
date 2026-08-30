const express = require('express');
const router = express.Router();
const intelligenceController = require('../controllers/intelligenceController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);

router.post('/recommend-dispatch', intelligenceController.getRecommendation);

module.exports = router;
