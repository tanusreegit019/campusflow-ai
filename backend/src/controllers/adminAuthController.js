const { ApiError } = require("../utils/apiError");
const { asyncHandler } = require("../utils/asyncHandler");
const { generateToken } = require("../services/auth.service");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

// @desc    Authenticate admin
// @route   POST /api/admin/login
// @access  Public
const adminLogin = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        throw new ApiError(400, "Please provide email and password");
    }

    // Check if admin is currently migrated to MongoDB
    const adminUserDoc = await User.findOne({ email, role: "Admin" });

    if (adminUserDoc) {
        // DB login flow
        const isMatch = await bcrypt.compare(password, adminUserDoc.password);
        if (!isMatch) {
            throw new ApiError(401, "Invalid admin credentials");
        }
        res.status(200).json({
            success: true,
            token: generateToken(adminUserDoc._id, adminUserDoc.role),
            user: {
                id: adminUserDoc._id,
                name: adminUserDoc.name,
                email: adminUserDoc.email,
                role: adminUserDoc.role
            }
        });
        return;
    }

    // Fallback Seed Login mechanism
    if (email === "admin@gmail.com" && password === "admin123") {
        const adminUser = {
            id: "admin-fixed-id",
            name: "Administrator",
            email: "admin@gmail.com",
            role: "Admin"
        };

        res.status(200).json({
            success: true,
            token: generateToken(adminUser.id, adminUser.role),
            user: adminUser
        });
    } else {
        throw new ApiError(401, "Invalid admin credentials");
    }
});

// @desc    Change admin password explicitly migrating to MongoDB
// @route   PUT /api/admin/change-password
// @access  Private (Admin Only)
const changeAdminPassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
        throw new ApiError(400, "Please provide all required fields");
    }

    if (newPassword !== confirmPassword) {
        throw new ApiError(400, "New password and Confirm password do not match");
    }

    const { id } = req.user;

    // Determine if admin is already migrated 
    let admin = null;
    if (id !== "admin-fixed-id") {
        admin = await User.findById(id);
    }

    // Initial Login Migration Trigger from "admin-fixed-id"
    if (!admin && id === "admin-fixed-id") {
        if (currentPassword !== "admin123") {
            throw new ApiError(401, "Incorrect current password");
        }

        // Ensure another admin wasn't created concurrently
        admin = await User.findOne({ email: "admin@gmail.com", role: "Admin" });
        if (admin) {
            throw new ApiError(400, "Admin user already migrated, please login again");
        }

        // Generate the new DB entity 
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        await User.create({
            name: "Administrator",
            email: "admin@gmail.com", // Keeping explicit admin email seed
            role: "Admin",
            password: hashedPassword
        });

        return res.status(200).json({ success: true, message: "Password updated successfully" });
    }

    // Already Migrated Admin
    if (admin) {
        const isMatch = await bcrypt.compare(currentPassword, admin.password);
        if (!isMatch) {
            throw new ApiError(401, "Incorrect current password");
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        admin.password = hashedPassword;
        await admin.save();

        return res.status(200).json({ success: true, message: "Password updated successfully" });
    }

    throw new ApiError(404, "Target admin entity not valid");
});

module.exports = {
    adminLogin,
    changeAdminPassword
};
