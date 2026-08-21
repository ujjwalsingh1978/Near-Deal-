const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            select: false
        },

        phone: {
            type: String
        },

        refreshToken: {
            type: String,
            select: false
        },

        location: {
            type: {
                type: String,
                enum: ['Point'],
                default: 'Point'
            },
            coordinates: {
                type: [Number],
                default: [0, 0]
            },
            updatedAt: {
                type: Date
            }
        },

        preferences: {
            categories: [{ type: String }],
            notifyRadius: {
                type: Number,
                default: 1000
            }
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

userSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('User', userSchema);