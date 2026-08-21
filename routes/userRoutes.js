const express = require('express');

const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const { getProfile, updateLocation } = require('../controllers/userController');

router.get('/profile', authMiddleware, getProfile);

router.put('/location', authMiddleware, updateLocation);

module.exports = router;