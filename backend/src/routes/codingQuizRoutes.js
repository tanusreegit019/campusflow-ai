const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middlewares/authMiddleware');

const {
    getCodingQuestions,
    createCodingQuestion,
    submitCodingSolution
} = require('../controllers/codingQuizController');

const { ROLES } = require('../constants/roles');

router.use(authenticate);

router.route('/')
    .get(getCodingQuestions)
    .post(authorize(ROLES.ADMIN), createCodingQuestion);

router.post('/:id/submit', submitCodingSolution);

module.exports = router;
