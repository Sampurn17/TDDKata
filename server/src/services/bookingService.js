const Booking = require('../models/Booking');
const Event = require('../models/Event');
const AppError = require('../utils/AppError');

const bookEvent = async (userId, eventId, tickets) => {
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new AppError('Tickets must be a positive integer', 400);
  }

  const event = await Event.findById(eventId);
  if (!event) throw new AppError('Event not found', 404);
  if (event.date_time <= new Date()) {
    throw new AppError('Cannot book a past event', 400);
  }

  const updatedEvent = await Event.findOneAndUpdate(
    { _id: eventId, seats_available: { $gte: tickets } },
    { $inc: { seats_available: -tickets } },
    { new: true }
  );
  if (!updatedEvent) {
    throw new AppError('Not enough seats available', 400);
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
  if (!booking) throw new AppError('Booking not found', 404);

  if (booking.user.toString() !== userId) {
    throw new AppError('Forbidden', 403);
  }
  if (booking.status === 'cancelled') {
    throw new AppError('Booking already cancelled', 400);
  }
  if (booking.event.date_time <= new Date()) {
    throw new AppError('Cannot cancel after event start', 400);
  }

  booking.status = 'cancelled';
  await booking.save();

  await Event.findByIdAndUpdate(booking.event._id, {
    $inc: { seats_available: booking.tickets },
  });

  return booking;
};

module.exports = { bookEvent, getUserBookings, cancelBooking };
