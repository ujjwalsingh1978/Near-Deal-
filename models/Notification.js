const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        store: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Store',
            required: true
        },

        offer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Offer',
            required: true
        },

        message: {
            type: String,
            required: true
        },

        isRead: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

notificationSchema.index({
    user: 1,
    offer: 1
});

module.exports = mongoose.model('Notification', notificationSchema);