const express = require('express');

const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');

const {
    createStore,
    getStores,
    getStoreById,
    updateStore,
    deleteStore,
    getNearbyStores
} = require('../controllers/storeController');


// Create Store
router.post('/', authMiddleware, createStore);

// Get All Stores
router.get('/', getStores);

//getNearByStores
router.get('/nearby', getNearbyStores);

// Get Store By ID
router.get('/:id', getStoreById);

// Update Store
router.put('/:id', authMiddleware, updateStore);

// Delete Store
router.delete('/:id', authMiddleware, deleteStore);




module.exports = router;