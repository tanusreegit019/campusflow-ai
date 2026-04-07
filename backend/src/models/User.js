const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
    },
    password: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ['Student', 'Admin'],
        default: 'Student',
    },
    // Additional profile fields (optional for basic registration)
    branch: {
        type: String,
        trim: true,
    },
    university: {
        type: String,
        trim: true,
    },
    bio: {
        type: String,
        trim: true,
    },
    location: {
        type: String,
        trim: true,
    },
    avatar: {
        type: String,
    },
    coverImage: {
        type: String,
    },
}, {
    timestamps: true, // Automatically manage createdAt and updatedAt fields
});

const User = mongoose.models.User || mongoose.model('User', userSchema);

module.exports = User;
