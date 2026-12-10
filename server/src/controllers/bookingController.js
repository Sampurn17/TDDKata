const bookingService = require('../services/bookingService');

const handleError = (res, err) => {
  res.status(err.status || 400).json({ message: err.message });
};

const bookEvent = async (req, res) => {
  try {
    const booking = await bookingService.bookEvent(
      req.user.id,
      req.params.id,
      req.body.tickets
    );
    res.status(201).json(booking);
  } catch (err) {
    handleError(res, err);
  }
};

const getMyBookings = async (req, res) => {
  try {
    const bookings = await bookingService.getUserBookings(req.user.id);
    res.json(bookings);
  } catch (err) {
    handleError(res, err);
  }
};

const cancelBooking = async (req, res) => {
  try {
    const booking = await bookingService.cancelBooking(req.user.id, req.params.id);
    res.json(booking);
  } catch (err) {
    handleError(res, err);
  }
};

module.exports = { bookEvent, getMyBookings, cancelBooking };
