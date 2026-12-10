const express = require('express');
const { authenticate } = require('../middleware/auth');
const { toggleWishlist } = require('../controllers/userController');

const router = express.Router();

router.post('/wishlist/:eventId', authenticate, toggleWishlist);

module.exports = router;
