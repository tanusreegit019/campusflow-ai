const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/authMiddleware');
const {
    getFolders,
    createFolder,
    deleteFolder
} = require('../controllers/folderController');

router.use(authenticate);

router.route('/')
    .get(getFolders)
    .post(createFolder);

router.delete('/:id', deleteFolder);

module.exports = router;