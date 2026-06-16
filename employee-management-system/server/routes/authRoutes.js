const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getUserProfile } = require('../controllers/authController');
const { validateRegister, validateLogin } = require('../middleware/validationMiddleware');
const { protect } = require('../middleware/authMiddleware');

// Public endpoints
router.post('/register', validateRegister, registerUser);
router.post('/login', validateLogin, loginUser);

// Protected endpoints
router.get('/profile', protect, getUserProfile);

module.exports = router;
