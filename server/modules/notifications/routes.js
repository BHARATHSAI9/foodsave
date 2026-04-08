const express = require('express');
const router = express.Router();
const { notificationController } = require('./index');
const { authenticate } = require('../../shared/middleware/auth');

router.get('/', authenticate, notificationController.getMyNotifications);
router.post('/:id/read', authenticate, notificationController.markRead);

module.exports = router;
