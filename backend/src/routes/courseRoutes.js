const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/authMiddleware');
const { generateRecommendations } = require('../controllers/courseController');

// Protect route to ensure only authenticated users can access recommendations
router.use(authenticate);

// AI Recommendation
router.post('/recommend', generateRecommendations);

module.exports = router;
