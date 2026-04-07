const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/authMiddleware');
const { getMe, updateMe } = require('../controllers/userController');
const { registerUser, loginUser } = require('../controllers/authController');
const { validateRequest } = require('../middlewares/validateMiddleware');
const { registerSchema, loginSchema } = require('../validations/auth.validation');

// Public routes
router.post('/register', validateRequest(registerSchema), registerUser);
router.post('/login', validateRequest(loginSchema), loginUser);

// Secure route mapping with token required
router.use(authenticate);

// Profile
router.get('/me', getMe);
router.put('/me', updateMe);

module.exports = router;
