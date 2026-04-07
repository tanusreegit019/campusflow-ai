const TimeTable = require('../models/TimeTable');
const { asyncHandler } = require('../utils/asyncHandler');
const { ApiError } = require('../utils/apiError');
const { ApiResponse } = require('../utils/apiResponse');

// @desc    Create a new timetable session
// @route   POST /api/timetable
// @access  Private
const createSession = asyncHandler(async (req, res) => {
    const { subject, faculty, room, day, startTime, endTime, color, reminder } = req.body;

    if (!subject || !day || !startTime || !endTime) {
        throw new ApiError(400, "Subject, Day, Start Time, and End Time are required");
    }

    const session = await TimeTable.create({
        userId: req.user._id,
        subject,
        faculty,
        room,
        day,
        startTime,
        endTime,
        color,
        reminder
    });

    res.status(201).json(new ApiResponse(201, session, "Class session created successfully"));
});

// @desc    Get all timetable sessions for logged-in user
// @route   GET /api/timetable
// @access  Private
const getSessions = asyncHandler(async (req, res) => {
    const sessions = await TimeTable.find({ userId: req.user._id });

    // Sort array in memory
    const daysOrder = { 'Monday': 1, 'Tuesday': 2, 'Wednesday': 3, 'Thursday': 4, 'Friday': 5, 'Saturday': 6, 'Sunday': 7 };

    sessions.sort((a, b) => {
        if (daysOrder[a.day] !== daysOrder[b.day]) {
            return daysOrder[a.day] - daysOrder[b.day];
        }
        return a.startTime.localeCompare(b.startTime);
    });

    res.status(200).json(new ApiResponse(200, sessions, "Timetable fetched successfully"));
});

// @desc    Get a single timetable session
// @route   GET /api/timetable/:id
// @access  Private
const getSessionById = asyncHandler(async (req, res) => {
    const session = await TimeTable.findOne({ _id: req.params.id, userId: req.user._id });

    if (!session) {
        throw new ApiError(404, "Class session not found");
    }

    res.status(200).json(new ApiResponse(200, session, "Session retrieved successfully"));
});

// @desc    Update a timetable session
// @route   PUT /api/timetable/:id
// @access  Private
const updateSession = asyncHandler(async (req, res) => {
    let session = await TimeTable.findOne({ _id: req.params.id, userId: req.user._id });

    if (!session) {
        throw new ApiError(404, "Class session not found");
    }

    session = await TimeTable.findByIdAndUpdate(
        req.params.id,
        { $set: req.body },
        { new: true, runValidators: true }
    );

    res.status(200).json(new ApiResponse(200, session, "Session updated successfully"));
});

// @desc    Delete a timetable session
// @route   DELETE /api/timetable/:id
// @access  Private
const deleteSession = asyncHandler(async (req, res) => {
    const session = await TimeTable.findOneAndDelete({ _id: req.params.id, userId: req.user._id });

    if (!session) {
        throw new ApiError(404, "Class session not found");
    }

    res.status(200).json(new ApiResponse(200, null, "Class session deleted successfully"));
});

module.exports = {
    createSession,
    getSessions,
    getSessionById,
    updateSession,
    deleteSession
};
