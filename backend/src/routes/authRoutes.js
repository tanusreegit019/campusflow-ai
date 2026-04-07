const express = require('express');
const { registerUser, loginUser, getUserProfile, updateUserProfile } = require('../controllers/authController');
const { validateRequest } = require('../middlewares/validateMiddleware');
const { registerSchema, loginSchema } = require('../validations/auth.validation');
const { updateUserSchema } = require('../validations/user.validation');
const { authenticate } = require('../middlewares/authMiddleware');
const { authLimiter } = require('../middlewares/rateLimiter');

const router = express.Router();

router.post('/register', authLimiter, validateRequest(registerSchema), registerUser);
router.post('/login', authLimiter, validateRequest(loginSchema), loginUser);

router.route('/profile')
    .get(authenticate, getUserProfile)
    .put(authenticate, validateRequest(updateUserSchema), updateUserProfile);

module.exports = router;
