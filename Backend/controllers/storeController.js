const Store = require('../models/Stores');
const Offer = require('../models/Offer');

// Create Store
const createStore = async (req, res) => {    // get store data from req.body
    try {
        const {
            name,
            description,
            address,
            location,
            geofenceRadius
        } = req.body;

        if (!name || !address || !location) {
            return res.status(400).json({
                message: 'Name, address and location are required'
            });
        }

        const store = await Store.create({
            name,
            description,
            address,
            location,
            geofenceRadius,
            owner: req.user._id
        });

        res.status(201).json({
            message: 'Store created successfully',
            store
        });

    } catch (error) {
        console.error('Create store error:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};


// Get All Stores
const getStores = async (req, res) => {
    try {
        const stores = await Store.find({ isActive: true })
            .populate('owner', 'name email');

        res.status(200).json({
            count: stores.length,
            stores
        });

    } catch (error) {
        console.error('Get stores error:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};


// Get Store By ID
const getStoreById = async (req, res) => {
    try {
        const store = await Store.findById(req.params.id)
            .populate('owner', 'name email');

        if (!store) {
            return res.status(404).json({
                message: 'Store not found'
            });
        }

        res.status(200).json({
            store
        });

    } catch (error) {
        console.error('Get store error:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};


// Update Store
const updateStore = async (req, res) => {
    try {
        const store = await Store.findById(req.params.id);

        if (!store) {
            return res.status(404).json({
                message: 'Store not found'
            });
        }

        // Only store owner can update
        if (store.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: 'You are not authorized to update this store'
            });
        }

        const {
            name,
            description,
            address,
            location,
            geofenceRadius
        } = req.body;

        store.name = name ?? store.name;
        store.description = description ?? store.description;
        store.address = address ?? store.address;
        store.location = location ?? store.location;
        store.geofenceRadius = geofenceRadius ?? store.geofenceRadius;

        await store.save();

        res.status(200).json({
            message: 'Store updated successfully',
            store
        });

    } catch (error) {
        console.error('Update store error:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};


// Delete Store
const deleteStore = async (req, res) => {
    try {
        const store = await Store.findById(req.params.id);

        if (!store) {
            return res.status(404).json({
                message: 'Store not found'
            });
        }

        // Only owner can delete
        if (store.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: 'You are not authorized to delete this store'
            });
        }

        // Soft delete
        store.isActive = false;

        await store.save();

        res.status(200).json({
            message: 'Store deleted successfully'
        });

    } catch (error) {
        console.error('Delete store error:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};

const getNearbyStores = async (req, res) => {
    try {
        const { latitude, longitude, radius = 5000 } = req.query;

        // Validate input
        if (!latitude || !longitude) {
            return res.status(400).json({
                message: 'Latitude and longitude are required'
            });
        }

        const lat = Number(latitude);
        const lng = Number(longitude);
        const maxDistance = Number(radius);

        if (
            Number.isNaN(lat) ||
            Number.isNaN(lng) ||
            Number.isNaN(maxDistance)
        ) {
            return res.status(400).json({
                message: 'Latitude, longitude and radius must be valid numbers'
            });
        }

        if (lat < -90 || lat > 90) {
            return res.status(400).json({
                message: 'Invalid latitude'
            });
        }

        if (lng < -180 || lng > 180) {
            return res.status(400).json({
                message: 'Invalid longitude'
            });
        }

        // Find nearby stores
        const stores = await Store.aggregate([
            {
                $geoNear: {
                    near: {
                        type: 'Point',
                        coordinates: [lng, lat]
                    },
                    distanceField: 'distance',
                    maxDistance: maxDistance,
                    spherical: true,
                    query: {
                        isActive: true
                    }
                }
            }
        ]);

        const storesWithOffers = await Promise.all(
            stores.map(async (store) => {

                const offers = await Offer.find({
                    store: store._id,
                    isActive: true,
                    startDate: { $lte: new Date() },
                    expiryDate: { $gte: new Date() }
                }).select(
                    'title description discount startDate expiryDate'
                );

                return {
                    ...store,
                    distance: Math.round(store.distance),
                    offers
                };
            })
        );

        res.status(200).json({
            count: storesWithOffers.length,
            stores: storesWithOffers
        });

    } catch (error) {
        console.error('Nearby stores error:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};


module.exports = {
    createStore,
    getStores,
    getStoreById,
    updateStore,
    deleteStore,
    getNearbyStores
};