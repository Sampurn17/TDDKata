const express = require('express');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { getAllBookings, getMyBookings, cancelBooking } = require('../controllers/bookingController');

const router = express.Router();

router.get('/', authenticate, requireAdmin, getAllBookings);
router.get('/me', authenticate, getMyBookings);
router.post('/:id/cancel', authenticate, cancelBooking);

module.exports = router;
