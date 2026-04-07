const { asyncHandler } = require('../utils/asyncHandler');
const { ApiError } = require('../utils/apiError');
const { ApiResponse } = require('../utils/apiResponse');
const Note = require('../models/Note');
const Folder = require('../models/Folder');
const QuizAttempt = require('../models/QuizAttempt');

// ==========================
// Get Dashboard Stats
// ==========================
const getDashboardStats = asyncHandler(async (req, res) => {
    const userId = req.user._id;

    // Run counting and aggregation concurrently
    const [totalNotes, totalFolders, totalQuizAttempts, aggregationResult] = await Promise.all([
        Note.countDocuments({ uploadedBy: userId }),
        Folder.countDocuments({ user: userId }),
        QuizAttempt.countDocuments({ userId: userId }),
        QuizAttempt.aggregate([
            { $match: { userId: userId } },
            {
                $group: {
                    _id: null,
                    uniqueQuizzes: { $addToSet: "$quizId" },
                    averagePercentage: { $avg: "$percentage" }
                }
            },
            {
                $project: {
                    totalQuizzes: { $size: "$uniqueQuizzes" },
                    averageScore: { $round: ["$averagePercentage", 0] }
                }
            }
        ])
    ]);

    let totalQuizzes = 0;
    let averageScore = 0;

    if (aggregationResult.length > 0) {
        totalQuizzes = aggregationResult[0].totalQuizzes;
        averageScore = aggregationResult[0].averageScore || 0;
    }

    res.status(200).json(
        new ApiResponse(
            200,
            {
                totalNotes,
                totalQuizzes,
                totalFolders,
                totalQuizAttempts,
                averageScore
            },
            "Dashboard stats fetched successfully"
        )
    );
});

module.exports = {
    getDashboardStats
};
