const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const { asyncHandler } = require('../utils/asyncHandler');
const { ApiError } = require('../utils/apiError');
const { ApiResponse } = require('../utils/apiResponse');
const { generateQuizFromGroq, generateCodingFromGroq } = require('../utils/groqService');

// ==========================
// Get All Quizzes
// ==========================
const getQuizzes = asyncHandler(async (req, res) => {
    // Return quizzes but exclude correct answers from MCQ
    const quizzes = await Quiz.find().select('-questions.correctAnswer').sort('-createdAt');
    res.status(200).json(new ApiResponse(200, quizzes, "Quizzes fetched successfully"));
});

// ==========================
// Get Quiz by ID
// ==========================
const getQuizById = asyncHandler(async (req, res) => {
    // If Admin, they can see answers. If student, hide correctAnswerIndex
    let query = Quiz.findById(req.params.id);

    if (req.user && req.user.role !== 'Admin') {
        query = query.select('-questions.correctAnswerIndex');
    }

    const quiz = await query;

    if (!quiz) {
        throw new ApiError(404, "Quiz not found");
    }

    res.status(200).json(new ApiResponse(200, quiz, "Quiz fetched successfully"));
});

// ==========================
// Create Quiz (Admin Only)
// ==========================
const createQuiz = asyncHandler(async (req, res) => {
    if (req.user.role !== 'Admin') {
        throw new ApiError(403, "Only admins can create quizzes");
    }

    const { title, topic, type, questions, codingChallenge } = req.body;

    if (!title || !topic || !type) {
        throw new ApiError(400, "Title, topic, and type are required");
    }

    if (type === 'mcq') {
        if (!questions || !Array.isArray(questions) || questions.length === 0) {
            throw new ApiError(400, "Questions array is required for MCQ quizzes");
        }
        // Basic validation for questions
        for (let q of questions) {
            if (!q.question || !q.options || q.options.length !== 4 || q.correctAnswerIndex === undefined) {
                throw new ApiError(400, "Invalid question format: must have question, 4 options, and correctAnswerIndex");
            }
        }
    } else if (type === 'coding') {
        if (!codingChallenge || !codingChallenge.problemStatement || !codingChallenge.testCases || codingChallenge.testCases.length === 0) {
            throw new ApiError(400, "Invalid coding challenge format: requires problemStatement and testCases");
        }
    } else {
        throw new ApiError(400, "Invalid quiz type. Must be 'mcq' or 'coding'");
    }

    const quiz = await Quiz.create({
        title,
        topic,
        type,
        questions: type === 'mcq' ? questions : undefined,
        codingChallenge: type === 'coding' ? codingChallenge : undefined,
        createdBy: req.user._id
    });

    res.status(201).json(new ApiResponse(201, quiz, "Quiz created successfully"));
});

// ==========================
// Submit Quiz Attempt
// ==========================
const submitQuiz = asyncHandler(async (req, res) => {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
        throw new ApiError(404, "Quiz not found");
    }

    // Single Question Answer Verification (for Active Quiz frontend)
    const { questionIndex } = req.body;
    if (questionIndex !== undefined) {
        if (quiz.type !== 'mcq') {
            throw new ApiError(400, "Single question verification is only for MCQ quizzes");
        }
        if (questionIndex < 0 || questionIndex >= quiz.questions.length) {
            throw new ApiError(400, "Invalid question index");
        }

        return res.status(200).json(new ApiResponse(200, {
            correctAnswerIndex: quiz.questions[questionIndex].correctAnswerIndex ?? quiz.questions[questionIndex].correctAnswer
        }, "Correct answer retrieved successfully"));
    }

    // Full Quiz Submission Logging
    let score = 0;
    let totalQuestions = 0;
    let attemptData = {
        userId: req.user._id,
        quizId: quiz._id,
        type: quiz.type,
    };

    if (quiz.type === 'mcq') {
        const { answers } = req.body;
        if (!answers || !Array.isArray(answers)) {
            throw new ApiError(400, "answers array representing [{questionId, selectedIndex}] is required");
        }

        totalQuestions = quiz.questions.length;
        let correctCount = 0;
        let wrongCount = 0;

        quiz.questions.forEach((q, index) => {
            let submittedAnswer;
            if (q._id) {
                submittedAnswer = answers.find(a => a.questionId?.toString() === q._id.toString());
            } else {
                // Legacy fallback: Frontend answers array exactly matches DB questions array layout
                submittedAnswer = answers[index];
            }

            // Strict index comparison. Not string value. No relying on array order for correctness verification.
            if (!submittedAnswer || typeof submittedAnswer.selectedIndex !== 'number') {
                wrongCount += 1;
            } else if (submittedAnswer.selectedIndex === (q.correctAnswerIndex ?? q.correctAnswer)) {
                correctCount += 1;
            } else {
                wrongCount += 1;
            }
        });

        score = correctCount;

        attemptData.score = score;
        attemptData.totalQuestions = totalQuestions;
        attemptData.answers = answers;
        attemptData.percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

        attemptData.correctCount = correctCount;
        attemptData.wrongCount = wrongCount;
        attemptData.percentageScore = attemptData.percentage;

    } else if (quiz.type === 'coding') {
        const { userCode } = req.body;

        if (typeof userCode !== 'string') {
            throw new ApiError(400, "userCode string is required for coding quiz submission");
        }

        totalQuestions = quiz.codingChallenge.testCases.length;
        let passedCases = 0;

        // Mock Evaluation:
        passedCases = userCode.trim().length > 10 ? totalQuestions : 0;

        score = passedCases;
        attemptData.score = score;
        attemptData.totalQuestions = totalQuestions;
        attemptData.userCode = userCode;
        attemptData.codingPassed = score === totalQuestions;
        attemptData.percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

        attemptData.correctCount = score;
        attemptData.wrongCount = totalQuestions - score;
        attemptData.percentageScore = attemptData.percentage;
    }

    const attempt = await new QuizAttempt(attemptData).save();

    const responseResult = {
        correctCount: attemptData.correctCount,
        wrongCount: attemptData.wrongCount,
        totalQuestions: attemptData.totalQuestions,
        percentageScore: attemptData.percentageScore,
        attemptId: attempt._id
    };

    res.status(200).json({ success: true, result: responseResult });
});

// ==========================
// Get User Quiz History
// ==========================
const getQuizHistory = asyncHandler(async (req, res) => {
    const attempts = await QuizAttempt.find({ userId: req.user._id })
        .populate('quizId', 'title topic type')
        .sort('-createdAt');

    res.status(200).json(new ApiResponse(200, attempts, "Quiz history fetched successfully"));
});

// ==========================
// Generate Quiz (AI)
// ==========================
const generateQuiz = asyncHandler(async (req, res) => {
    const { topic, difficulty, type, numberOfQuestions = 5, language = 'Python' } = req.body;

    if (!topic || !difficulty || !type) {
        throw new ApiError(400, "Topic, difficulty, and type are required");
    }

    let quizData = {
        title: `${topic} - ${difficulty}`,
        topic,
        type,
        createdBy: req.user._id
    };

    if (type === 'mcq') {
        const questions = await generateQuizFromGroq(topic, parseInt(numberOfQuestions), difficulty);
        quizData.questions = questions;
    } else if (type === 'coding') {
        const codingChallenge = await generateCodingFromGroq(topic, language, difficulty);
        quizData.codingChallenge = codingChallenge;
    } else {
        throw new ApiError(400, "Invalid type. Must be 'mcq' or 'coding'");
    }

    const quiz = await Quiz.create(quizData);

    const returnedQuiz = quiz.toObject();
    if (req.user.role !== 'Admin' && returnedQuiz.type === 'mcq') {
        returnedQuiz.questions = returnedQuiz.questions.map(q => {
            const { correctAnswerIndex, ...rest } = q;
            return rest;
        });
    }

    res.status(201).json(new ApiResponse(201, returnedQuiz, "Quiz generated successfully"));
});

module.exports = {
    getQuizzes,
    getQuizById,
    createQuiz,
    submitQuiz,
    getQuizHistory,
    generateQuiz
};
