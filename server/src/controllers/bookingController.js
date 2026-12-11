const bookingService = require('../services/bookingService');
const { asyncHandler } = require('../middleware/errorHandler');

const bookEvent = asyncHandler(async (req, res) => {
  const booking = await bookingService.bookEvent(
    req.user.id,
    req.params.id,
    req.body.tickets
  );
  res.status(201).json(booking);
});

const getAllBookings = asyncHandler(async (req, res) => {
  const bookings = await bookingService.getAllBookings();
  res.json(bookings);
});

const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await bookingService.getUserBookings(req.user.id);
  res.json(bookings);
});

const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.cancelBooking(req.user.id, req.params.id);
  res.json(booking);
});

module.exports = { bookEvent, getAllBookings, getMyBookings, cancelBooking };
