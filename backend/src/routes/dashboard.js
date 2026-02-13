const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  getDashboardStats,
  getRevenueChart,
  getProjectProgress,
  getRecentActivities
} = require('../controllers/dashboardController');

router.use(authenticate);

router.get('/stats', getDashboardStats);
router.get('/revenue-chart', getRevenueChart);
router.get('/project-progress', getProjectProgress);
router.get('/recent-activities', getRecentActivities);

module.exports = router;
