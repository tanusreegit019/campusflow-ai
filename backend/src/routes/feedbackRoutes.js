const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/authMiddleware');
const { submitFeedback, getMyFeedback, deleteMyFeedback } = require('../controllers/feedbackController');

// All feedback routes require authentication
router.use(authenticate);

// Submit new feedback
router.post('/', submitFeedback);

// Get all feedback for the logged-in user
router.get('/my', getMyFeedback);

// Delete specific feedback entry by ID
router.delete('/:id', deleteMyFeedback);

module.exports = router;
