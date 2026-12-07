const socketAuth = require('./socketAuth');
const User = require('../models/User');
const Store = require('../models/Stores');
const Offer = require('../models/Offer');
const Notification = require('../models/Notification');

const { isInsideGeofence, markUserInside, markUserOutside } = require('../utils/geofenceState');

const setupSocket = (io) => {
    // Socket authentication
    io.use(socketAuth);

    io.on('connection', (socket) => {
        const userId = socket.user.userId;

        console.log(`User connected: ${socket.id} User: ${userId}`);

        // SEND LOCATION
        socket.on('send-location', async (data) => {
            try {
                const { latitude, longitude } = data;

                // Validate location
                if (latitude === undefined || longitude === undefined) {
                    socket.emit('location-error', {
                        message: 'Latitude and longitude are required'
                    });
                    return;
                }

                const lat = Number(latitude);
                const lng = Number(longitude);

                if (Number.isNaN(lat) || Number.isNaN(lng)) {
                    socket.emit('location-error', {
                        message: 'Invalid latitude or longitude'
                    });
                    return;
                }

                if (lat < -90 || lat > 90) {
                    socket.emit('location-error', {
                        message: 'Invalid latitude'
                    });
                    return;
                }

                if (lng < -180 || lng > 180) {
                    socket.emit('location-error', {
                        message: 'Invalid longitude'
                    });
                    return;
                }

                // UPDATE USER LOCATION
                await User.findByIdAndUpdate(
                    userId,
                    {
                        location: {
                            type: 'Point',
                            coordinates: [lng, lat],
                            updatedAt: new Date()
                        }
                    },
                    { new: true }
                );

                console.log(`Location updated: ${lat}, ${lng}`);

                // FIND NEARBY STORES 
                const stores = await Store.aggregate([
                    {
                        $geoNear: {
                            near: {
                                type: 'Point',
                                coordinates: [lng, lat]
                            },
                            distanceField: 'distance',
                            maxDistance: 5000,
                            spherical: true,
                            query: { isActive: true }
                        }
                    }
                ]);

                console.log(`Nearby stores found: ${stores.length}`);

                // CHECK EACH STORE
                for (const store of stores) {
                    const distance = Math.round(store.distance);
                    const geofenceRadius = store.geofenceRadius || 500;

                    // CHECK GEOFENCE
                    const inside = isInsideGeofence(distance, geofenceRadius);
                    const wasInside = markUserInside(userId, store._id, inside);

                    // USER ENTERED GEOFENCE
                    if (inside && !wasInside) {
                        console.log(`User entered geofence: ${store.name}`);

                        // Find active offers
                        const now = new Date();

                        const offers = await Offer.find({
                            store: store._id,
                            isActive: true,
                            startDate: { $lte: now },
                            expiryDate: { $gte: now }
                        }).select('title description discount startDate expiryDate');

                        console.log(`Active offers found: ${offers.length}`);

                        // Create notifications
                        for (const offer of offers) {
                            const alreadyNotified = await Notification.findOne({
                                user: userId,
                                store: store._id,
                                offer: offer._id
                            });

                            if (alreadyNotified) continue;

                            await Notification.create({
                                user: userId,
                                store: store._id,
                                offer: offer._id,
                                message: `New offer available at ${store.name}`
                            });
                        }

                        // Send ENTER event
                        socket.emit('geofence-enter', {
                            message: `You are near ${store.name}`,
                            store: {
                                id: store._id,
                                name: store.name,
                                address: store.address
                            },
                            distance,
                            geofenceRadius,
                            offers
                        });
                    }

                    // USER EXITED GEOFENCE
                    if (!inside && wasInside) {
                        console.log(`User exited geofence: ${store.name}`);

                        socket.emit('geofence-exit', {
                            message: `You left ${store.name}`,
                            store: {
                                id: store._id,
                                name: store.name,
                                address: store.address
                            },
                            distance,
                            geofenceRadius
                        });
                    }
                }

                // SEND LOCATION RESPONSE
                socket.emit('location-updated', {
                    message: 'Location updated successfully',
                    location: {
                        latitude: lat,
                        longitude: lng
                    }
                });
            } catch (error) {
                console.error('Location/socket error:', error);

                socket.emit('location-error', {
                    message: 'Unable to process location'
                });
            }
        });

        // GET GEOFENCE STATUS
        socket.on('get-geofence-status', async () => {
            try {
                const user = await User.findById(userId).select('location');

                if (!user || !user.location || !user.location.coordinates) {
                    socket.emit('geofence-status', { stores: [] });
                    return;
                }

                const [longitude, latitude] = user.location.coordinates;

                // Find nearby stores
                const stores = await Store.aggregate([
                    {
                        $geoNear: {
                            near: {
                                type: 'Point',
                                coordinates: [longitude, latitude]
                            },
                            distanceField: 'distance',
                            maxDistance: 5000,
                            spherical: true,
                            query: { isActive: true }
                        }
                    }
                ]);

                const result = stores.map((store) => {
                    const distance = Math.round(store.distance);
                    const geofenceRadius = store.geofenceRadius || 500;
                    const inside = isInsideGeofence(distance, geofenceRadius);

                    return {
                        storeId: store._id,
                        storeName: store.name,
                        distance,
                        geofenceRadius,
                        inside
                    };
                });

                socket.emit('geofence-status', { stores: result });
            } catch (error) {
                console.error('Geofence status error:', error);
                socket.emit('geofence-status', { stores: [] });
            }
        });

        // DISCONNECT
        socket.on('disconnect', () => {
            console.log(`User disconnected: ${socket.id}`);
        });
    });
};

module.exports = setupSocket;