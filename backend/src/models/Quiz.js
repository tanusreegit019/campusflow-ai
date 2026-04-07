const mongoose = require('mongoose');

const testCaseSchema = new mongoose.Schema({
    input: { type: String, required: true },
    expectedOutput: { type: String, required: true }
}, { _id: false });

const codingChallengeSchema = new mongoose.Schema({
    problemStatement: { type: String, required: true },
    inputFormat: { type: String, required: true },
    outputFormat: { type: String, required: true },
    sampleInput: { type: String, required: true },
    sampleOutput: { type: String, required: true },
    testCases: [testCaseSchema]
}, { _id: false });

const mcqQuestionSchema = new mongoose.Schema({
    question: { type: String, required: true },
    options: {
        type: [String],
        required: true,
        validate: [v => v.length === 4, 'Must have exactly 4 options']
    },
    correctAnswerIndex: { type: Number, required: true, min: 0, max: 3 }
}, { _id: false });

const quizSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    topic: { type: String, required: true, trim: true },
    type: { type: String, enum: ['mcq', 'coding'], required: true },
    questions: {
        type: [mcqQuestionSchema],
        required: function () { return this.type === 'mcq'; }
    },
    codingChallenge: {
        type: codingChallengeSchema,
        required: function () { return this.type === 'coding'; }
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

const Quiz = mongoose.models.Quiz || mongoose.model('Quiz', quizSchema);
module.exports = Quiz;
