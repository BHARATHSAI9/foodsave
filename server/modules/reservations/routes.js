const express = require('express');
const router = express.Router();
const reservationController = require('./reservationController');
const { authenticate, authorize } = require('../../shared/middleware/auth');

// consumer routes
router.post('/', authenticate, authorize('consumer'), reservationController.reserve);
router.get('/mine', authenticate, authorize('consumer'), reservationController.myReservations);
router.post('/:id/cancel', authenticate, authorize('consumer'), reservationController.cancel);

// vendor routes
router.post('/scan', authenticate, authorize('vendor'), reservationController.scanQr);
router.post('/:reservationId/fulfill', authenticate, authorize('vendor'), reservationController.fulfillOrder);

module.exports = router;
