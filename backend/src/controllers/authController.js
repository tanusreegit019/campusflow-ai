const User = require("../models/User");
const { asyncHandler } = require("../utils/asyncHandler");
const { ApiError } = require("../utils/apiError");
const { ApiResponse } = require("../utils/apiResponse");
const { hashPassword, comparePassword, generateToken } = require("../services/auth.service");

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });

    if (userExists) {
        throw new ApiError(400, "User already exists with this email");
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = await User.create({
        name,
        email,
        password: hashedPassword,
        role: "Student", // default
    });

    if (user) {
        res.status(201).json({
            success: true,
            token: generateToken(user._id, user.role),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } else {
        throw new ApiError(400, "Invalid user data");
    }
});

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    // Prevent Admin from logging in through student route
    if (email === "admin@gmail.com") {
        throw new ApiError(403, "Admins must use the admin login portal");
    }

    // Check for user email
    const user = await User.findOne({ email });

    if (!user) {
        throw new ApiError(401, "Invalid email or password");
    }

    const isMatch = await comparePassword(password, user.password);

    if (!isMatch) {
        throw new ApiError(401, "Invalid email or password");
    }

    res.status(200).json({
        success: true,
        token: generateToken(user._id, user.role),
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    });
});

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
        res.status(200).json(new ApiResponse(200, user, "User profile retrieved successfully"));
    } else {
        throw new ApiError(404, "User not found");
    }
});

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if (user) {
        user.name = req.body.name || user.name;
        user.branch = req.body.branch || user.branch;
        user.university = req.body.university || user.university;

        // Password update handled separately usually, or added here if needed

        const updatedUser = await user.save();

        res.status(200).json(
            new ApiResponse(200, {
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                role: updatedUser.role,
                branch: updatedUser.branch,
                university: updatedUser.university,
                token: generateToken(updatedUser._id, updatedUser.role)
            }, "Profile updated successfully")
        );
    } else {
        throw new ApiError(404, "User not found");
    }
});

module.exports = {
    registerUser,
    loginUser,
    getUserProfile,
    updateUserProfile
};
