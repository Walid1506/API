const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authGuard = require('../middleware/authGuard');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/refresh', authController.refreshToken); 
router.post('/logout', authController.logout);
router.get('/profile', authGuard, authController.getProfile); 

module.exports = router;