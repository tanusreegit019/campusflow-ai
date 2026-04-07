const express = require('express');
const router = express.Router();
const {
    createSession,
    getSessions,
    getSessionById,
    updateSession,
    deleteSession
} = require('../controllers/timeTableController');
const { authenticate } = require('../middlewares/authMiddleware');

router.use(authenticate); // Protect all timetable routes

router.route('/')
    .get(getSessions)
    .post(createSession);

router.route('/:id')
    .get(getSessionById)
    .put(updateSession)
    .delete(deleteSession);

module.exports = router;
