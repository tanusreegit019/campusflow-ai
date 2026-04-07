const User = require('../models/user');

exports.getMe = async (req, res) => {
    try {
        // req.user is set by authMiddleware
        const user = await User.findById(req.user.id).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'User profile retrieved successfully',
            data: user
        });
    } catch (error) {
        console.error('Get Profile Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server Error while fetching profile'
        });
    }
};

exports.updateMe = async (req, res) => {
    try {
        const { name, bio, location, avatar, coverImage, university, semester } = req.body;

        // Build allowed updates explicitely to prevent tampering with email or password
        const updates = {};
        if (name !== undefined) updates.name = name;
        if (bio !== undefined) updates.bio = bio;
        if (location !== undefined) updates.location = location;
        if (avatar !== undefined) updates.avatar = avatar;
        if (coverImage !== undefined) updates.coverImage = coverImage;
        if (university !== undefined) updates.university = university;
        if (semester !== undefined) updates.semester = semester;

        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { $set: updates },
            { new: true, runValidators: true }
        ).select('-password');

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: updatedUser
        });

    } catch (error) {
        console.error('Update Profile Error:', error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: Object.values(error.errors).map(val => val.message).join(', ')
            });
        }
        res.status(500).json({
            success: false,
            message: 'Server Error while updating profile'
        });
    }
};
