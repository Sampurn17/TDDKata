const express = require('express');
const { authenticate } = require('../middleware/auth');
const { getMyBookings, cancelBooking } = require('../controllers/bookingController');

const router = express.Router();

router.get('/me', authenticate, getMyBookings);
router.post('/:id/cancel', authenticate, cancelBooking);

module.exports = router;
