const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    action: {
        type: String,
        required: true, // e.g., 'Completed Quiz', 'Uploaded Note', 'Logged In'
    },
    targetId: {
        type: mongoose.Schema.Types.ObjectId, // ID of the related item (Quiz, Note, etc.)
    },
    targetModel: {
        type: String, // e.g., 'Quiz', 'Note'
    },
    details: {
        type: String // Extra info
    }
}, {
    timestamps: true,
});

module.exports = mongoose.model('Activity', activitySchema);
