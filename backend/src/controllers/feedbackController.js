const Feedback = require('../models/Feedback');

exports.submitFeedback = async (req, res) => {
    try {
        const { name, email, message, rating } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({
                success: false,
                message: 'Name, email, and message are required fields.'
            });
        }

        const newFeedback = await new Feedback({
            userId: req.user.id,
            name,
            email,
            message,
            rating
        }).save();

        res.status(201).json({
            success: true,
            message: 'Feedback submitted successfully',
            data: newFeedback
        });
    } catch (error) {
        console.error('Submit Feedback Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server Error while submitting feedback'
        });
    }
};

exports.getMyFeedback = async (req, res) => {
    try {
        const feedbacks = await Feedback.find({ userId: req.user.id })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: 'Feedback retrieved successfully',
            data: feedbacks
        });
    } catch (error) {
        console.error('Get Feedback Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server Error while retrieving feedback'
        });
    }
};

exports.deleteMyFeedback = async (req, res) => {
    try {
        const feedback = await Feedback.findOneAndDelete({ _id: req.params.id, userId: req.user.id });

        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: 'Feedback not found or unauthorized'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Feedback deleted successfully',
            data: {}
        });
    } catch (error) {
        console.error('Delete Feedback Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server Error while deleting feedback'
        });
    }
};
