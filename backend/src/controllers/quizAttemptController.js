const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const QuizAttempt = require('../models/QuizAttempt');
const Result = require('../models/Result');
const Activity = require('../models/Activity');
const { asyncHandler } = require('../utils/asyncHandler');
const { ApiError } = require('../utils/apiError');
const { ApiResponse } = require('../utils/apiResponse');

// @desc    Submit a quiz attempt
// @route   POST /api/quizzes/:id/submit
// @access  Private
const submitQuizAttempt = asyncHandler(async (req, res) => {
    const quizId = req.params.id;
    const { answers } = req.body; // Array of { questionId, selectedOptionId }

    const quiz = await Quiz.findById(quizId);
    if (!quiz || !quiz.isActive) {
        throw new ApiError(404, "Quiz not found or is inactive");
    }

    const questions = await Question.find({ quiz: quizId });
    if (questions.length === 0) {
        throw new ApiError(400, "Cannot submit attempt for an empty quiz");
    }

    let score = 0;
    const processedAnswers = [];

    // Process each answer and calculate score
    for (const q of questions) {
        // Find user answer for this question
        const userAnswer = answers.find(a => a.questionId.toString() === q._id.toString());

        let isCorrect = false;
        let selectedOptionText = null;

        if (userAnswer) {
            const selectedOption = q.options.find(opt => opt._id.toString() === userAnswer.selectedOptionId);
            if (selectedOption) {
                selectedOptionText = selectedOption.text;
                isCorrect = selectedOption.isCorrect;
                if (isCorrect) score += 1; // 1 point per correct answer
            }
        }

        processedAnswers.push({
            question: q._id,
            selectedOption: selectedOptionText || "No answer", // Assuming storing text instead of ID for simplicity in historical records
            isCorrect
        });
    }

    // Save Attempt
    const attempt = await QuizAttempt.create({
        user: req.user._id,
        quiz: quizId,
        score,
        totalQuestions: questions.length,
        answers: processedAnswers
    });

    // Save Result Record
    const result = await Result.create({
        user: req.user._id,
        type: 'quiz',
        referenceId: quizId,
        typeModel: 'Quiz',
        score,
        maxScore: questions.length
    });

    // Save Activity
    await Activity.create({
        user: req.user._id,
        action: 'Completed Quiz',
        targetId: quizId,
        targetModel: 'Quiz',
        details: `Score: ${score}/${questions.length}`
    });

    res.status(201).json(new ApiResponse(201, {
        attempt,
        result
    }, "Quiz submitted successfully"));
});

// @desc    Get user's attempts for a quiz
// @route   GET /api/attempts/:id
// @access  Private
const getAttemptsByQuizId = asyncHandler(async (req, res) => {
    const quizId = req.params.id;

    // Admins see all for this quiz, students see only their own
    const query = { quiz: quizId };
    if (req.user.role !== 'Admin') {
        query.user = req.user._id;
    }

    const attempts = await QuizAttempt.find(query)
        .populate('user', 'name email')
        .sort('-completedAt');

    res.status(200).json(new ApiResponse(200, attempts, "Attempts fetched successfully"));
});

module.exports = {
    submitQuizAttempt,
    getAttemptsByQuizId
};
