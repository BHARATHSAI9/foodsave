const express = require('express');
const router = express.Router();
const dashboardController = require('./dashboardController');
const { authenticate, authorize } = require('../../shared/middleware/auth');

router.get('/stats', authenticate, authorize('vendor'), dashboardController.getStats);

module.exports = router;
