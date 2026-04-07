const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/authMiddleware');
const {
    getQuizzes,
    getQuizById,
    createQuiz,
    submitQuiz,
    getQuizHistory,
    generateQuiz
} = require('../controllers/quizController');

router.use(authenticate);

router.post('/generate', generateQuiz);

router.route('/')
    .get(getQuizzes)
    .post(createQuiz); // Admin filtering is handled inside the controller

router.get('/history', getQuizHistory);

router.route('/:id')
    .get(getQuizById);

router.post('/:id/submit', submitQuiz);

module.exports = router;
