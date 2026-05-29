const express = require('express');
const router = express.Router();
const { submitReport, getReports, getTodayReports } = require('../controllers/reportController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', protect, getReports);
router.get('/today', protect, adminOnly, getTodayReports);
router.post('/', protect, submitReport);

module.exports = router;
