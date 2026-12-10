const Booking = require('../models/Booking');
const Event = require('../models/Event');

const createError = (message, status) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

const bookEvent = async (userId, eventId, tickets) => {
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw createError('Tickets must be a positive integer', 400);
  }

  const event = await Event.findById(eventId);
  if (!event) throw createError('Event not found', 404);
  if (event.date_time <= new Date()) {
    throw createError('Cannot book a past event', 400);
  }

  const updatedEvent = await Event.findOneAndUpdate(
    { _id: eventId, seats_available: { $gte: tickets } },
    { $inc: { seats_available: -tickets } },
    { new: true }
  );
  if (!updatedEvent) {
    throw createError('Not enough seats available', 400);
  }

  return Booking.create({
    user: userId,
    event: eventId,
    tickets,
    total_price: tickets * event.ticket_price,
    status: 'confirmed',
  });
};

const getUserBookings = async (userId) => {
  return Booking.find({ user: userId }).populate('event').sort({ booked_at: -1 });
};

const cancelBooking = async (userId, bookingId) => {
  const booking = await Booking.findById(bookingId).populate('event');
  if (!booking) throw createError('Booking not found', 404);

  if (booking.user.toString() !== userId) {
    throw createError('Forbidden', 403);
  }
  if (booking.status === 'cancelled') {
    throw createError('Booking already cancelled', 400);
  }
  if (booking.event.date_time <= new Date()) {
    throw createError('Cannot cancel after event start', 400);
  }

  booking.status = 'cancelled';
  await booking.save();

  await Event.findByIdAndUpdate(booking.event._id, {
    $inc: { seats_available: booking.tickets },
  });

  return booking;
};

module.exports = { bookEvent, getUserBookings, cancelBooking };
