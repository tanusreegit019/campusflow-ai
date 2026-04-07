const mongoose = require('mongoose');

const quizAttemptSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
    type: { type: String, enum: ['mcq', 'coding'], required: true },
    score: { type: Number, required: true },
    correctCount: { type: Number, required: true },
    wrongCount: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    percentage: { type: Number, required: true },
    percentageScore: { type: Number, required: true },
    answers: { type: mongoose.Schema.Types.Mixed }, // Object mapping questionIndex -> optionIndex 
    userCode: { type: String }, // For coding
    codingPassed: { type: Boolean }, // For coding
    completedAt: { type: Date, default: Date.now }
}, { timestamps: true });

const QuizAttempt = mongoose.models.QuizAttempt || mongoose.model('QuizAttempt', quizAttemptSchema);
module.exports = QuizAttempt;
