const express = require('express');

const router = express.Router();

const {
    getNotifications,
    markAsRead,
    deleteNotification
} = require('../controllers/notificationController');

const authMiddleware = require('../middleware/authMiddleware');


// Get all notifications
router.get(
    '/',
    authMiddleware,
    getNotifications
);


// Mark notification as read
router.patch(
    '/:id/read',
    authMiddleware,
    markAsRead
);


// Delete notification
router.delete(
    '/:id',
    authMiddleware,
    deleteNotification
);


module.exports = router;