const express = require('express');
const router = express.Router();
const { adminLogin, changeAdminPassword } = require('../controllers/adminAuthController');
const { getAdminDashboardData, getAdminStudents, getAdminActivity, getAdminFeedback } = require('../controllers/adminController');
const { authLimiter } = require('../middlewares/rateLimiter');
const { authenticate, authorize } = require('../middlewares/authMiddleware');
// We don't apply strict JOI validation here as it's just hardcoded, but you could 
// reuse loginSchema if you want.
const { validateRequest } = require('../middlewares/validateMiddleware');
const { loginSchema } = require('../validations/auth.validation');

router.post('/login', authLimiter, adminLogin);
router.get('/dashboard', authenticate, authorize('Admin'), getAdminDashboardData);
router.get('/students', authenticate, authorize('Admin'), getAdminStudents);
router.get('/activity', authenticate, authorize('Admin'), getAdminActivity);
router.get('/feedback', authenticate, authorize('Admin'), getAdminFeedback);
router.put('/change-password', authenticate, authorize('Admin'), changeAdminPassword);

module.exports = router;
