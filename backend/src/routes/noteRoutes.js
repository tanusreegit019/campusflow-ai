const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/authMiddleware');
const { upload } = require('../config/multer');
const { getNotes, createNote, deleteNote } = require('../controllers/noteController');

router.use(authenticate);

router.route('/')
    .get(getNotes)
    .post(upload.single('file'), createNote);

router.delete('/:id', deleteNote);

module.exports = router;
