const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            trim: true
        },

        discount: {
            type: Number,
            required: true,
            min: 0,
            max: 100
        },

        store: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Store',
            required: true
        },

        startDate: {
            type: Date,
            required: true
        },

        expiryDate: {
            type: Date,
            required: true
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);


module.exports = mongoose.model('Offer', offerSchema);