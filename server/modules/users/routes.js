const express = require('express');
const router = express.Router();
const userController = require('./userController');
const { authenticate } = require('../../shared/middleware/auth');

router.post('/signup', userController.signup);
router.post('/login', userController.login);
router.get('/profile', authenticate, userController.getProfile);

module.exports = router;
