const Note = require('../models/Note');
const FileModel = require('../models/File');
const Activity = require('../models/Activity');
const { asyncHandler } = require('../utils/asyncHandler');
const { ApiError } = require('../utils/apiError');
const { ApiResponse } = require('../utils/apiResponse');
const fs = require('fs');
const path = require('path');

// @desc    Get all notes
// @route   GET /api/notes
// @access  Private
const getNotes = asyncHandler(async (req, res) => {
    let query = {};
    if (req.user.role === 'Student') {
        query = { $or: [{ isPublic: true }, { uploadedBy: req.user._id }] };
    }

    const notes = await Note.find(query)
        .populate('uploadedBy', 'name')
        .sort('-createdAt');

    res.status(200).json(new ApiResponse(200, notes, "Notes fetched successfully"));
});

// @desc    Upload/Create a new note
// @route   POST /api/notes
// @access  Private
const createNote = asyncHandler(async (req, res) => {
    const { title, content, subject, isPublic, folder } = req.body;
    let fileUrl = null;

    if (req.file) {
        await FileModel.create({
            originalName: req.file.originalname,
            filename: req.file.filename,
            path: req.file.path,
            size: req.file.size,
            mimetype: req.file.mimetype,
            uploadedBy: req.user._id
        });
        fileUrl = `/uploads/${req.file.filename}`;
    }

    const note = await Note.create({
        title,
        content,
        subject,
        folder,
        isPublic: isPublic !== undefined ? isPublic : false,
        fileUrl,
        uploadedBy: req.user._id
    });

    await Activity.create({
        user: req.user._id,
        action: 'Created Note',
        targetId: note._id,
        targetModel: 'Note'
    });

    res.status(201).json(new ApiResponse(201, note, "Note created successfully"));
});

// @desc    Delete a note
// @route   DELETE /api/notes/:id
// @access  Private
const deleteNote = asyncHandler(async (req, res) => {
    const note = await Note.findById(req.params.id);

    if (!note) {
        throw new ApiError(404, "Note not found");
    }

    // Check authorization
    if (note.uploadedBy.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
        throw new ApiError(403, "Not authorized to delete this note");
    }

    if (note.fileUrl) {
        const filename = note.fileUrl.split('/').pop();
        const filePath = path.join(__dirname, '..', '..', 'uploads', filename);

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
        await FileModel.findOneAndDelete({ filename });
    }

    await Note.findByIdAndDelete(req.params.id);

    res.status(200).json(new ApiResponse(200, {}, "Note deleted successfully"));
});

module.exports = {
    getNotes,
    createNote,
    deleteNote
};
