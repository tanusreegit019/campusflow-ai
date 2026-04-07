const CodingQuestion = require('../models/CodingQuestion');
const Result = require('../models/Result');
const Activity = require('../models/Activity');
const { asyncHandler } = require('../utils/asyncHandler');
const { ApiError } = require('../utils/apiError');
const { ApiResponse } = require('../utils/apiResponse');

// @desc    Get all coding questions
// @route   GET /api/coding-quizzes
// @access  Private
const getCodingQuestions = asyncHandler(async (req, res) => {
    const questions = await CodingQuestion.find()
        .populate('createdBy', 'name')
        .sort('-createdAt');

    // Students shouldn't see test case details (expected output etc. unless implemented specifically)
    // We will return only public info for students
    if (req.user.role === 'Student') {
        const publicQuestions = questions.map(q => {
            const { testCases, ...questionData } = q.toObject();
            // Only show inputs and expected outputs for visible test cases
            questionData.testCases = testCases.filter(tc => !tc.isHidden).map(tc => ({
                input: tc.input,
                expectedOutput: tc.expectedOutput // Optional, to guide them
            }));
            return questionData;
        });
        return res.status(200).json(new ApiResponse(200, publicQuestions, "Coding questions fetched successfully"));
    }

    res.status(200).json(new ApiResponse(200, questions, "Coding questions fetched successfully"));
});

// @desc    Create a coding question
// @route   POST /api/coding-quizzes
// @access  Private (Admin)
const createCodingQuestion = asyncHandler(async (req, res) => {
    const { title, description, difficulty, testCases } = req.body;

    const question = await CodingQuestion.create({
        title,
        description,
        difficulty,
        testCases,
        createdBy: req.user._id
    });

    await Activity.create({
        user: req.user._id,
        action: 'Created Coding Quiz',
        targetId: question._id,
        targetModel: 'CodingQuestion'
    });

    res.status(201).json(new ApiResponse(201, question, "Coding question created successfully"));
});

// @desc    Submit coding question solution (Simulated)
// @route   POST /api/coding-quizzes/:id/submit
// @access  Private
const submitCodingSolution = asyncHandler(async (req, res) => {
    const questionId = req.params.id;
    const { code, language } = req.body;

    // Simulation: In a real app, this code would be sent to an isolated execution environment
    // (like Docker or a service like Piston API) to run the code against the testCases.
    // Here we will simulate a score based on random pass/fail for demonstration.

    const question = await CodingQuestion.findById(questionId);
    if (!question) throw new ApiError(404, "Coding question not found");

    const passedCases = Math.floor(Math.random() * (question.testCases.length + 1));
    const score = (passedCases / question.testCases.length) * 100;

    const result = await Result.create({
        user: req.user._id,
        type: 'coding_quiz',
        referenceId: questionId,
        typeModel: 'CodingQuestion',
        score: passedCases,
        maxScore: question.testCases.length,
        details: { code, language, passedCases }
    });

    await Activity.create({
        user: req.user._id,
        action: 'Submitted Code',
        targetId: questionId,
        targetModel: 'CodingQuestion',
        details: `Passed ${passedCases}/${question.testCases.length} tests`
    });

    res.status(201).json(new ApiResponse(201, {
        result,
        message: `Code execution simulated. Passed ${passedCases} out of ${question.testCases.length} tests.`
    }, "Solution submitted and evaluated"));
});

module.exports = {
    getCodingQuestions,
    createCodingQuestion,
    submitCodingSolution
};
