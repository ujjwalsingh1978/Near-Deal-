const Offer = require('../models/Offer');
const Store = require('../models/Stores');


// Create Offer
const createOffer = async (req, res) => {
    try {
        const {
            title,
            description,
            discount,
            store,
            startDate,
            expiryDate
        } = req.body;

        // Validate required fields
        if (
            !title ||
            discount === undefined ||
            !store ||
            !startDate ||
            !expiryDate
        ) {
            return res.status(400).json({
                message: 'Required fields are missing'
            });
        }

        // Check store exists
        const existingStore = await Store.findById(store);

        if (!existingStore) {
            return res.status(404).json({
                message: 'Store not found'
            });
        }

        // Only store owner can create offer
        if (
            existingStore.owner.toString() !==
            req.user._id.toString()
        ) {
            return res.status(403).json({
                message: 'You are not authorized to create an offer for this store'
            });
        }

        const offer = await Offer.create({
            title,
            description,
            discount,
            store,
            startDate,
            expiryDate
        });

        res.status(201).json({
            message: 'Offer created successfully',
            offer
        });

    } catch (error) {
        console.error('Create offer error:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};


// Get All Offers
const getOffers = async (req, res) => {
    try {
        const offers = await Offer.find({ isActive: true })
            .populate('store', 'name address location');

        res.status(200).json({
            count: offers.length,
            offers
        });

    } catch (error) {
        console.error('Get offers error:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};


// Get Offer By ID
const getOfferById = async (req, res) => {
    try {
        const offer = await Offer.findById(req.params.id)
            .populate('store', 'name address location');

        if (!offer) {
            return res.status(404).json({
                message: 'Offer not found'
            });
        }

        res.status(200).json({
            offer
        });

    } catch (error) {
        console.error('Get offer error:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};


// Update Offer
const updateOffer = async (req, res) => {
    try {
        const offer = await Offer.findById(req.params.id)
            .populate('store');

        if (!offer) {
            return res.status(404).json({
                message: 'Offer not found'
            });
        }

        // Check store ownership
        if (
            offer.store.owner.toString() !==
            req.user._id.toString()
        ) {
            return res.status(403).json({
                message: 'You are not authorized to update this offer'
            });
        }

        const {
            title,
            description,
            discount,
            startDate,
            expiryDate,
            isActive
        } = req.body;

        offer.title = title ?? offer.title;
        offer.description = description ?? offer.description;
        offer.discount = discount ?? offer.discount;
        offer.startDate = startDate ?? offer.startDate;
        offer.expiryDate = expiryDate ?? offer.expiryDate;
        offer.isActive = isActive ?? offer.isActive;

        await offer.save();

        res.status(200).json({
            message: 'Offer updated successfully',
            offer
        });

    } catch (error) {
        console.error('Update offer error:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};


// Delete Offer
const deleteOffer = async (req, res) => {
    try {
        const offer = await Offer.findById(req.params.id)
            .populate('store');

        if (!offer) {
            return res.status(404).json({
                message: 'Offer not found'
            });
        }

        // Check ownership
        if (
            offer.store.owner.toString() !==
            req.user._id.toString()
        ) {
            return res.status(403).json({
                message: 'You are not authorized to delete this offer'
            });
        }

        // Soft delete
        offer.isActive = false;

        await offer.save();

        res.status(200).json({
            message: 'Offer deleted successfully'
        });

    } catch (error) {
        console.error('Delete offer error:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};



//this code finds stores first and then finds offers for each store separately in JavaScript.
const getNearbyOffers = async (req, res) => {
    try {
        const { radius = 5000 } = req.query;

        // Check if user has location
        if (
            !req.user.location ||
            !req.user.location.coordinates ||
            req.user.location.coordinates.length !== 2
        ) {
            return res.status(400).json({
                message: 'User location is not available'
            });
        }

        // Get user's location
        const [longitude, latitude] = req.user.location.coordinates;

        const maxDistance = Number(radius);

        if (Number.isNaN(maxDistance) || maxDistance <= 0) {
            return res.status(400).json({
                message: 'Radius must be a valid positive number'
            });
        }

        // Find nearby stores
        const nearbyStores = await Store.aggregate([
            {
                $geoNear: {
                    near: {
                        type: 'Point',
                        coordinates: [longitude, latitude]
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

        // Find active offers for nearby stores
        const nearbyOffers = await Promise.all(
            nearbyStores.map(async (store) => {

                const offers = await Offer.find({
                    store: store._id,

                    isActive: true,

                    startDate: {
                        $lte: new Date()
                    },

                    expiryDate: {
                        $gte: new Date()
                    }
                }).select(
                    'title description discount startDate expiryDate'
                );

                return offers.map((offer) => ({
                    offer,

                    store: {
                        id: store._id,
                        name: store.name,
                        address: store.address
                    },

                    distance: Math.round(store.distance)
                }));
            })
        );

        // Convert nested arrays into one array
        const result = nearbyOffers.flat();

        res.status(200).json({
            count: result.length,

            userLocation: {
                latitude,
                longitude
            },

            radius: maxDistance,

            offers: result
        });

    } catch (error) {

        console.error('Nearby offers error:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};


//Use for Scaling the project 
//use to handle large processing
// const getNearbyOffers = async (req, res) => {
//     try {
//         const { radius = 5000 } = req.query;

//         // Check user location
//         if (
//             !req.user.location ||
//             !req.user.location.coordinates ||
//             req.user.location.coordinates.length !== 2
//         ) {
//             return res.status(400).json({
//                 message: 'User location is not available'
//             });
//         }

//         const [longitude, latitude] = req.user.location.coordinates;

//         const maxDistance = Number(radius);

//         if (Number.isNaN(maxDistance) || maxDistance <= 0) {
//             return res.status(400).json({
//                 message: 'Radius must be a valid positive number'
//             });
//         }

//         const now = new Date();

//         const nearbyDeals = await Store.aggregate([
//             // 1. Find nearby stores
//             {
//                 $geoNear: {
//                     near: {
//                         type: 'Point',
//                         coordinates: [longitude, latitude]
//                     },
//                     distanceField: 'distance',
//                     maxDistance: maxDistance,
//                     spherical: true,
//                     query: {
//                         isActive: true
//                     }
//                 }
//             },

//             // 2. Find offers belonging to each store
//             {
//                 $lookup: {
//                     from: 'offers',

//                     let: {
//                         storeId: '$_id'
//                     },

//                     pipeline: [
//                         {
//                             $match: {
//                                 $expr: {
//                                     $eq: ['$store', '$$storeId']
//                                 },

//                                 isActive: true,

//                                 startDate: {
//                                     $lte: now
//                                 },

//                                 expiryDate: {
//                                     $gte: now
//                                 }
//                             }
//                         },

//                         {
//                             $project: {
//                                 title: 1,
//                                 description: 1,
//                                 discount: 1,
//                                 startDate: 1,
//                                 expiryDate: 1
//                             }
//                         }
//                     ],

//                     as: 'offers'
//                 }
//             },

//             // 3. Return only stores that have offers
//             {
//                 $match: {
//                     'offers.0': {
//                         $exists: true
//                     }
//                 }
//             },

//             // 4. Select response fields
//             {
//                 $project: {
//                     name: 1,
//                     description: 1,
//                     address: 1,
//                     location: 1,
//                     distance: 1,
//                     offers: 1
//                 }
//             }
//         ]);

//         // Convert distance from meters to rounded value
//         const result = nearbyDeals.map((store) => ({
//             store: {
//                 id: store._id,
//                 name: store.name,
//                 description: store.description,
//                 address: store.address
//             },

//             distance: Math.round(store.distance),

//             offers: store.offers
//         }));

//         res.status(200).json({
//             count: result.length,

//             userLocation: {
//                 latitude,
//                 longitude
//             },

//             radius: maxDistance,

//             deals: result
//         });

//     } catch (error) {
//         console.error('Nearby deals error:', error);

//         res.status(500).json({
//             message: 'Server error'
//         });
//     }
// };


module.exports = {
    createOffer,
    getOffers,
    getOfferById,
    updateOffer,
    deleteOffer,
    getNearbyOffers
};