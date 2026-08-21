const mongoose = require('mongoose');
const storeSchema = new mongoose.Schema(
    {
        name:{
            type: String,
            required: true,
            trim: true

        },
        description: {
            type: String,
            trim: true
        },

        address: {
            type: String,
            required: true,
            trim: true
        },
        location:{
            type: {
                type:String,
                enum:['Point'],
                default: 'Point'
            },
            coordinates:{
                type: [Number],
                required: true
            }
        },
        geofenceRadius:{
            type: Number,
            default: 500  // 500 meter radius
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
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
storeSchema.index({
    location: '2dsphere'
});

module.exports = mongoose.model('Store', storeSchema);