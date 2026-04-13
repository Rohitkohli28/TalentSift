const express = require('express');
const { getDashboardStats } = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');
const { requireHR } = require('../middleware/roleMiddleware');

const router = express.Router();

// All dashboard routes require authentication + HR role
router.use(protect);
router.use(requireHR);

// GET /api/dashboard/stats — Get dashboard statistics and chart data
router.get('/stats', getDashboardStats);

module.exports = router;
