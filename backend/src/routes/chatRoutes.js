const express = require('express');
const router = express.Router();
const {
    createChat,
    sendMessage,
    getChats,
    getChatById,
    deleteChat
} = require('../controllers/chatController');
const { authenticate } = require('../middlewares/authMiddleware');

router.use(authenticate); // All chat routes require authentication

router.route('/')
    .post(createChat)
    .get(getChats);

router.route('/:id')
    .get(getChatById)
    .delete(deleteChat);

router.route('/:id/message')
    .post(sendMessage);

module.exports = router;
