const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/authMiddleware');
const { validateRequest } = require('../middlewares/validateMiddleware');
const { submitAttemptSchema } = require('../validations/quiz.validation');

const {
    submitQuizAttempt,
    getAttemptsByQuizId
} = require('../controllers/quizAttemptController');

router.use(authenticate);

// Submit route mapped to /api/quizzes in main index, or we can use separate route
router.post('/submit/:id', validateRequest(submitAttemptSchema), submitQuizAttempt);
router.get('/:id', getAttemptsByQuizId);

module.exports = router;
