const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    title: {
        type: String,
        required: [true, 'Project title is required']
    },
    description: {
        type: String,
        required: [true, 'Project description is required']
    },
    courseName: {
        type: String,
        required: [true, 'Course name is required']
    },
    status: {
        type: String,
        enum: ['Not Started', 'In Progress', 'Completed'],
        default: 'Not Started'
    },
    progress: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },
    deadline: {
        type: Date
    },
    teamType: {
        type: String,
        enum: ['Solo', 'Team'],
        default: 'Solo'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Project', projectSchema);
