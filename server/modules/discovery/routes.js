const express = require('express');
const router = express.Router();
const discoveryController = require('./discoveryController');

// all discovery routes are public - no auth needed to browse food
router.get('/nearby', discoveryController.nearby);
router.get('/search', discoveryController.search);
router.get('/all', discoveryController.all);

module.exports = router;
