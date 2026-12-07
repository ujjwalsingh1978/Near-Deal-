const express = require('express');

const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');

const {
    createOffer,
    getOffers,
    getOfferById,
    updateOffer,
    deleteOffer,
    getNearbyOffers
} = require('../controllers/offerController');


// Create Offer
router.post('/', authMiddleware, createOffer);

// Get All Offers
router.get('/', getOffers);

//get nearby offer
router.get('/nearby',authMiddleware, getNearbyOffers);

// Get Offer By ID
router.get('/:id', getOfferById);

// Update Offer
router.put('/:id', authMiddleware, updateOffer);

// Delete Offer
router.delete('/:id', authMiddleware, deleteOffer);




module.exports = router;