const express = require('express');
const router = express.Router();
const { paymentController } = require('./paymentController');
const { authenticate, authorize } = require('../../shared/middleware/auth');

router.get('/earnings', authenticate, authorize('vendor'), paymentController.getEarnings);

module.exports = router;
