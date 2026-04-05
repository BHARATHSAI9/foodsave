const express = require('express');
const router = express.Router();
const listingController = require('./listingController');
const { authenticate, authorize } = require('../../shared/middleware/auth');

// vendors only
router.post('/', authenticate, authorize('vendor'), listingController.create);
router.get('/mine', authenticate, authorize('vendor'), listingController.getMyListings);
router.delete('/:id', authenticate, authorize('vendor'), listingController.remove);

// anyone can view a listing
router.get('/:id', listingController.getById);

module.exports = router;
