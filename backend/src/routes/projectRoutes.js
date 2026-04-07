const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/authMiddleware');
const {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject,
    generateAISuggestions
} = require('../controllers/projectController');

// All routes require authentication
router.use(authenticate);

// AI Suggestions (MUST be defined before /:id to avoid interpreting 'ai-suggestions' as an ID)
router.post('/ai-suggestions', generateAISuggestions);

// Standard CRUD
router.post('/', createProject);
router.get('/', getProjects);
router.get('/:id', getProjectById);
router.put('/:id', updateProject);
router.delete('/:id', deleteProject);

module.exports = router;
