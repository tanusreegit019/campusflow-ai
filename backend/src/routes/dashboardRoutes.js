const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/authMiddleware');
const { getDashboardStats } = require('../controllers/dashboardController');

router.use(authenticate);

// The frontend directly requests /api/dashboard/stats
router.get('/stats', getDashboardStats);

module.exports = router;
