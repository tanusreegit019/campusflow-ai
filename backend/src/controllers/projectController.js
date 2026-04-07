const Project = require('../models/Project');
const { Groq } = require('groq-sdk');

// Ensure Groq API key is available
const groq = process.env.GROQ_API_KEY ? new Groq({ apiKey: process.env.GROQ_API_KEY }) : null;

exports.createProject = async (req, res) => {
    try {
        const { title, description, courseName, deadline, teamType, status, progress } = req.body;

        if (!title || !description || !courseName) {
            return res.status(400).json({
                success: false,
                message: 'Please provide title, description, and courseName'
            });
        }

        const project = await new Project({
            userId: req.user.id,
            title,
            description,
            courseName,
            deadline,
            teamType,
            status,
            progress
        }).save();

        res.status(201).json({
            success: true,
            data: project
        });
    } catch (error) {
        console.error('Create Project Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server Error while creating project'
        });
    }
};

exports.getProjects = async (req, res) => {
    try {
        const projects = await Project.find({ userId: req.user.id })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: projects
        });
    } catch (error) {
        console.error('Get Projects Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server Error while fetching projects'
        });
    }
};

exports.getProjectById = async (req, res) => {
    try {
        const project = await Project.findOne({ _id: req.params.id, userId: req.user.id });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        res.status(200).json({
            success: true,
            data: project
        });
    } catch (error) {
        console.error('Get Project Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server Error while fetching project'
        });
    }
};

exports.updateProject = async (req, res) => {
    try {
        const project = await Project.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            req.body,
            { new: true, runValidators: true }
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        res.status(200).json({
            success: true,
            data: project
        });
    } catch (error) {
        console.error('Update Project Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server Error while updating project'
        });
    }
};

exports.deleteProject = async (req, res) => {
    try {
        const project = await Project.findOneAndDelete({ _id: req.params.id, userId: req.user.id });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (error) {
        console.error('Delete Project Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server Error while deleting project'
        });
    }
};

exports.generateAISuggestions = async (req, res) => {
    try {
        const { courseName, difficulty, projectCount = 5 } = req.body;

        if (!courseName) {
            return res.status(400).json({
                success: false,
                message: 'courseName is required for AI suggestions'
            });
        }

        if (!groq) {
            return res.status(500).json({
                success: false,
                message: 'AI Service is currently unavailable (Missing API Key)'
            });
        }

        const prompt = `Generate ${projectCount} academic project ideas for a student studying ${courseName}. Provide a mix of concepts suitable for a ${difficulty || 'mixed'} difficulty level. 
        Respond strictly with a JSON array containing objects exactly matching this structure:
        [{ "title": string, "description": string, "difficulty": string, "technologies": string[], "estimatedDuration": string }]
        Do not include any other markdown text or conversational wrappers. Return only the JSON array.`;

        const response = await groq.chat.completions.create({
            messages: [{ role: 'user', content: prompt }],
            model: 'llama-3.3-70b-versatile',
        });

        const replyContent = response.choices[0]?.message?.content || "[]";
        const jsonString = replyContent.replace(/```json\n?|\n?```/g, '').trim();

        let parsedData;
        try {
            parsedData = JSON.parse(jsonString);
        } catch (parseError) {
            console.error('AI JSON Parsing Error:', parseError);
            console.error('Failed String:', jsonString);
            return res.status(500).json({
                success: false,
                message: 'AI generated invalid data. Please try again.'
            });
        }

        if (!Array.isArray(parsedData) || parsedData.length === 0) {
            return res.status(500).json({
                success: false,
                message: 'AI returned an empty or invalid array format. Please try again.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'AI project suggestions generated successfully',
            data: parsedData
        });
    } catch (error) {
        console.error('AI Suggestion Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server Error while communicating with AI service'
        });
    }
};
