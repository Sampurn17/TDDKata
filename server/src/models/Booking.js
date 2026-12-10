const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  tickets: { type: Number, required: true },
  total_price: { type: Number, required: true },
  booked_at: { type: Date, default: Date.now },
  status: { type: String, default: 'confirmed' },
});

module.exports = mongoose.model('Booking', bookingSchema);
