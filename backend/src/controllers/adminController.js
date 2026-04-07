const { asyncHandler } = require("../utils/asyncHandler");
const User = require("../models/User");
const Note = require("../models/Note");
const QuizAttempt = require("../models/QuizAttempt");
const Feedback = require("../models/Feedback");
const TimeTable = require("../models/Timetable");
const Quiz = require("../models/Quiz");

// @desc    Get Admin Dashboard Data
// @route   GET /api/admin/dashboard
// @access  Private (Admin only)
const getAdminDashboardData = asyncHandler(async (req, res) => {
    try {
        const totalStudents = await User.countDocuments({ role: "Student" });
        const totalNotes = await Note.countDocuments();
        const totalQuizAttempts = await QuizAttempt.countDocuments();
        const totalCourses = 12; // Hardcoded mock value as requested
        const totalFeedback = await Feedback.countDocuments();

        const recentUsers = await User.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .select('-password');

        res.status(200).json({
            success: true,
            data: {
                totalStudents,
                totalNotes,
                totalQuizAttempts,
                totalCourses,
                totalFeedback,
                recentUsers
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching dashboard data" });
    }
});

// @desc    Get all students for Admin Management
// @route   GET /api/admin/students
// @access  Private (Admin only)
const getAdminStudents = asyncHandler(async (req, res) => {
    try {
        const students = await User.find({ role: "Student" })
            .select('-password')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            students
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching students data" });
    }
});

// @desc    Get Admin Activity Log
// @route   GET /api/admin/activity
// @access  Private (Admin only)
const getAdminActivity = asyncHandler(async (req, res) => {
    try {
        // Fetch Notes
        const notes = await Note.find()
            .populate('uploadedBy', 'name email')
            .sort({ createdAt: -1 })
            .limit(20);

        const noteActivities = notes.map(note => ({
            type: 'note',
            title: `Uploaded note: ${note.title || 'Untitled'}`,
            timestamp: note.createdAt,
            user: note.uploadedBy ? { name: note.uploadedBy.name, email: note.uploadedBy.email } : { name: 'Unknown', email: '' }
        }));

        // Fetch Quiz Attempts
        const quizAttempts = await QuizAttempt.find()
            .populate('userId', 'name email')
            .populate('quizId', 'title')
            .sort({ createdAt: -1 })
            .limit(20);

        const quizActivities = quizAttempts.map(attempt => ({
            type: 'quiz',
            title: `Completed quiz: ${attempt.quizId?.title || 'Unknown Quiz'} (${attempt.score}%)`,
            timestamp: attempt.createdAt || attempt.completedAt,
            user: attempt.userId ? { name: attempt.userId.name, email: attempt.userId.email } : { name: 'Unknown', email: '' }
        }));

        // Fetch TimeTable Entries
        const timetables = await TimeTable.find()
            .populate('userId', 'name email')
            .sort({ createdAt: -1 })
            .limit(20);

        const planActivities = timetables.map(plan => ({
            type: 'plan',
            title: `Added study plan: ${plan.subject || 'New Subject'}`,
            timestamp: plan.createdAt,
            user: plan.userId ? { name: plan.userId.name, email: plan.userId.email } : { name: 'Unknown', email: '' }
        }));

        // Combine, sort, and limit
        const allActivities = [...noteActivities, ...quizActivities, ...planActivities]
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, 50);

        res.status(200).json({
            success: true,
            activities: allActivities
        });
    } catch (error) {
        console.error("Error fetching admin activity:", error);
        res.status(500).json({ success: false, message: "Error fetching activity data" });
    }
});

// @desc    Get all feedback for Admin Management
// @route   GET /api/admin/feedback
// @access  Private (Admin only)
const getAdminFeedback = asyncHandler(async (req, res) => {
    try {
        const feedbacks = await Feedback.find()
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            feedbacks
        });
    } catch (error) {
        console.error("Error fetching admin feedback:", error);
        res.status(500).json({ success: false, message: "Error fetching feedback data" });
    }
});

module.exports = {
    getAdminDashboardData,
    getAdminStudents,
    getAdminActivity,
    getAdminFeedback
};
