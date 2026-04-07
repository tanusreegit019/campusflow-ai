const Chat = require("../models/Chat");
const { asyncHandler } = require("../utils/asyncHandler");
const { ApiError } = require("../utils/apiError");
const { ApiResponse } = require("../utils/apiResponse");
const Groq = require("groq-sdk");

// Initialize Groq client
const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

// @desc    Create a new chat session and send first message
// @route   POST /api/chat
// @access  Private
const createChat = asyncHandler(async (req, res) => {
    const { message, mode = "Basic" } = req.body;

    if (!message) {
        throw new ApiError(400, "Message is required to start a chat");
    }

    // Determine system prompt based on mode
    let systemPrompt = "You are an AI study assistant. Help the user learn effectively.";
    if (mode === 'Detailed') {
        systemPrompt = "You are an expert AI tutor. Provide highly detailed, comprehensive explanations. Break down complex topics into understandable parts and provide examples.";
    } else if (mode === 'Code') {
        systemPrompt = "You are an expert software engineer AI tutor. Focus on providing clean, optimized, and well-commented code. Explain algorithms and data structures clearly.";
    }

    const messagesArray = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message }
    ];

    try {
        const chatCompletion = await groq.chat.completions.create({
            messages: messagesArray,
            model: "llama-3.3-70b-versatile",
            temperature: 0.7,
            max_completion_tokens: 2000,
        });

        const replyContent = chatCompletion.choices[0]?.message?.content || "I couldn't process that.";

        // Generate a simple title based on the first message
        let title = message.substring(0, 40);
        if (message.length > 40) title += "...";

        const newChat = await Chat.create({
            userId: req.user._id,
            title,
            messages: [
                { role: 'user', content: message },
                { role: 'assistant', content: replyContent }
            ]
        });

        res.status(201).json(new ApiResponse(201, newChat, "Chat created successfully"));
    } catch (error) {
        console.error("Groq API Error:", error);
        throw new ApiError(500, "Failed to communicate with AI Service: " + error.message);
    }
});

// @desc    Send a message in an existing chat
// @route   POST /api/chat/:id/message
// @access  Private
const sendMessage = asyncHandler(async (req, res) => {
    const { message, mode = "Basic" } = req.body;

    if (!message) {
        throw new ApiError(400, "Message content is required");
    }

    const chat = await Chat.findOne({ _id: req.params.id, userId: req.user._id });

    if (!chat) {
        throw new ApiError(404, "Chat session not found");
    }

    // Determine system prompt based on mode
    let systemPrompt = "You are an AI study assistant. Help the user learn effectively.";
    if (mode === 'Detailed') {
        systemPrompt = "You are an expert AI tutor. Provide highly detailed, comprehensive explanations. Break down complex topics into understandable parts and provide examples.";
    } else if (mode === 'Code') {
        systemPrompt = "You are an expert software engineer AI tutor. Focus on providing clean, optimized, and well-commented code. Explain algorithms and data structures clearly.";
    }

    // Format conversation history for Groq
    const groqHistory = [
        { role: 'system', content: systemPrompt },
        ...chat.messages.map(msg => ({
            role: msg.role === 'assistant' ? 'assistant' : 'user',
            content: msg.content
        })),
        { role: 'user', content: message }
    ];

    try {
        const chatCompletion = await groq.chat.completions.create({
            messages: groqHistory,
            model: "llama-3.3-70b-versatile",
            temperature: 0.7,
            max_completion_tokens: 2000,
        });

        const replyContent = chatCompletion.choices[0]?.message?.content || "I couldn't process that.";

        chat.messages.push({ role: 'user', content: message });
        chat.messages.push({ role: 'assistant', content: replyContent });

        // Update title if it's still 'New Chat'
        if (chat.title === 'New Chat') {
            chat.title = message.substring(0, 40) + (message.length > 40 ? "..." : "");
        }

        chat.updatedAt = Date.now();
        await chat.save();

        res.status(200).json(new ApiResponse(200, chat, "Message sent successfully"));
    } catch (error) {
        console.error("Groq API Error:", error);
        throw new ApiError(500, "Failed to communicate with AI Service: " + error.message);
    }
});

// @desc    Get all active chats for user
// @route   GET /api/chat
// @access  Private
const getChats = asyncHandler(async (req, res) => {
    const chats = await Chat.find({ userId: req.user._id })
        .sort({ updatedAt: -1 })
        .select('-messages'); // Only transmit overview metadata to preserve bandwidth

    res.status(200).json(new ApiResponse(200, chats, "Chats retrieved successfully"));
});

// @desc    Get single chat with history
// @route   GET /api/chat/:id
// @access  Private
const getChatById = asyncHandler(async (req, res) => {
    const chat = await Chat.findOne({ _id: req.params.id, userId: req.user._id });

    if (!chat) {
        throw new ApiError(404, "Chat not found");
    }

    res.status(200).json(new ApiResponse(200, chat, "Chat retrieved successfully"));
});

// @desc    Delete a chat session
// @route   DELETE /api/chat/:id
// @access  Private
const deleteChat = asyncHandler(async (req, res) => {
    const chat = await Chat.findOneAndDelete({ _id: req.params.id, userId: req.user._id });

    if (!chat) {
        throw new ApiError(404, "Chat not found");
    }

    res.status(200).json(new ApiResponse(200, null, "Chat deleted successfully"));
});

module.exports = {
    createChat,
    sendMessage,
    getChats,
    getChatById,
    deleteChat
};
