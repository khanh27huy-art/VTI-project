const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/auth.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

// @route   POST /api/auth/register
// @desc    Register a new user
router.post('/register', register);

// @route   POST /api/auth/login
// @desc    Authenticate user & get JWT token
router.post('/login', login);

// @route   GET /api/auth/me
// @desc    Get current logged in user profile (protected)
router.get('/me', verifyToken, getMe);

module.exports = router;
