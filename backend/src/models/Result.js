const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    type: {
        type: String,
        enum: ['quiz', 'coding_quiz'],
        required: true,
    },
    referenceId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true, // ID of Quiz or CodingQuestion
        refPath: 'typeModel'
    },
    typeModel: {
        type: String,
        required: true,
        enum: ['Quiz', 'CodingQuestion']
    },
    score: {
        type: Number,
        required: true,
        default: 0
    },
    maxScore: {
        type: Number,
        required: true,
    },
    details: {
        type: mongoose.Schema.Types.Mixed // Flexible field for specific feedback or submission code
    }
}, {
    timestamps: true,
});

module.exports = mongoose.model('Result', resultSchema);
