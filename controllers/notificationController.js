const Notification = require('../models/Notification');

// Get user's notifications
const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({
            user: req.user._id
        })
            .populate('store', 'name address')
            .populate(
                'offer',
                'title description discount startDate expiryDate'
            )
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: notifications.length,
            notifications
        });

    } catch (error) {
        console.error('Get notifications error:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};


// Mark notification as read
const markAsRead = async (req, res) => {
    try {
        const notification =
            await Notification.findOne({
                _id: req.params.id,
                user: req.user._id
            });

        if (!notification) {
            return res.status(404).json({
                message: 'Notification not found'
            });
        }

        notification.isRead = true;

        await notification.save();

        res.status(200).json({
            message: 'Notification marked as read',
            notification
        });

    } catch (error) {
        console.error('Mark notification error:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};


// Delete notification
const deleteNotification = async (req, res) => {
    try {
        const notification =
            await Notification.findOneAndDelete({
                _id: req.params.id,
                user: req.user._id
            });

        if (!notification) {
            return res.status(404).json({
                message: 'Notification not found'
            });
        }

        res.status(200).json({
            message: 'Notification deleted successfully'
        });

    } catch (error) {
        console.error('Delete notification error:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};


module.exports = {
    getNotifications,
    markAsRead,
    deleteNotification
};