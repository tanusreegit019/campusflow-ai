const express = require('express');
const router = express.Router();

// Route Files
const noteRoutes = require('./noteRoutes');
const folderRoutes = require('./folderRoutes');
const quizRoutes = require('./quizRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const chatRoutes = require('./chatRoutes');
const timeTableRoutes = require('./timetableRoutes');
const projectRoutes = require('./projectRoutes');
const courseRoutes = require('./courseRoutes');
const feedbackRoutes = require('./feedbackRoutes');
const userRoutes = require('./userRoutes');
const adminAuthRoutes = require('./adminAuthRoutes');

// =========================
// Register Routes
// =========================

router.use('/notes', noteRoutes);
router.use('/folders', folderRoutes);
router.use('/quizzes', quizRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/chat', chatRoutes);
router.use('/timetable', timeTableRoutes);
router.use('/projects', projectRoutes);
router.use('/courses', courseRoutes);
router.use('/feedback', feedbackRoutes);
router.use('/users', userRoutes);
router.use('/admin', adminAuthRoutes);

// =========================
// Health Check (Optional)
// =========================
router.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'API is running successfully 🚀'
    });
});

module.exports = router;