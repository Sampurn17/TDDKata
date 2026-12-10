const express = require('express');
const { authenticate, requireAdmin } = require('../middleware/auth');
const {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
  addSeats,
} = require('../controllers/eventController');
const { bookEvent } = require('../controllers/bookingController');

const router = express.Router();

router.get('/', getUpcomingEvents);
router.get('/search', searchEvents);
router.post('/', authenticate, requireAdmin, createEvent);
router.put('/:id', authenticate, requireAdmin, updateEvent);
router.delete('/:id', authenticate, requireAdmin, deleteEvent);
router.post('/:id/add-seats', authenticate, requireAdmin, addSeats);
router.post('/:id/book', authenticate, bookEvent);

module.exports = router;
