const express = require('express');
const router = express.Router();
const { getAdminDashboard, getEmployeeDashboard } = require('../controllers/dashboardController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/admin', protect, adminOnly, getAdminDashboard);
router.get('/employee', protect, getEmployeeDashboard);

module.exports = router;
