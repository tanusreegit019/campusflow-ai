const mongoose = require('mongoose');

const timeTableSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    subject: {
        type: String,
        required: [true, 'Subject is required'],
        trim: true
    },
    faculty: {
        type: String,
        trim: true
    },
    room: {
        type: String,
        trim: true
    },
    day: {
        type: String,
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        required: [true, 'Day of week is required']
    },
    startTime: {
        type: String,
        required: [true, 'Start time is required'],
        match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please use a valid HH:mm time format']
    },
    endTime: {
        type: String,
        required: [true, 'End time is required'],
        match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please use a valid HH:mm time format']
    },
    color: {
        type: String,
        default: 'bg-blue-100 text-blue-800'
    },
    reminder: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true,
});

const TimeTable = mongoose.models.TimeTable || mongoose.model('TimeTable', timeTableSchema);
module.exports = TimeTable;
