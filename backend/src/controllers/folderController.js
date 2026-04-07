const Folder = require('../models/Folder');
const { asyncHandler } = require('../utils/asyncHandler');
const { ApiResponse } = require('../utils/apiResponse');
const { ApiError } = require('../utils/apiError');

// ==========================
// Get All Folders (User Only)
// ==========================
const getFolders = asyncHandler(async (req, res) => {
    const folders = await Folder.find({
        createdBy: req.user._id
    }).sort('-createdAt');

    res.status(200).json(
        new ApiResponse(200, folders, "Folders fetched successfully")
    );
});

// ==========================
// Create Folder
// ==========================
const createFolder = asyncHandler(async (req, res) => {
    const { name } = req.body;

    if (!name) {
        throw new ApiError(400, "Folder name is required");
    }

    const folder = await Folder.create({
        name,
        createdBy: req.user._id
    });

    res.status(201).json(
        new ApiResponse(201, folder, "Folder created successfully")
    );
});

// ==========================
// Delete Folder
// ==========================
const deleteFolder = asyncHandler(async (req, res) => {
    const folder = await Folder.findById(req.params.id);

    if (!folder) {
        throw new ApiError(404, "Folder not found");
    }

    if (folder.createdBy.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "Not authorized");
    }

    await folder.deleteOne();

    res.status(200).json(
        new ApiResponse(200, {}, "Folder deleted successfully")
    );
});

module.exports = {
    getFolders,
    createFolder,
    deleteFolder
};