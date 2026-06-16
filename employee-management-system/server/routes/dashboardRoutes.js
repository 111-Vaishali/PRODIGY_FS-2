const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');

// Dashboard statistics (accessible by all authenticated users)
router.get('/stats', protect, getDashboardStats);

module.exports = router;
