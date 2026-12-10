const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  event_code: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  venue: { type: String, required: true },
  category: { type: String, required: true },
  date_time: { type: Date, required: true },
  ticket_price: { type: Number, required: true },
  seats_available: { type: Number, required: true },
  image: { type: String },
  description: { type: String },
});

module.exports = mongoose.model('Event', eventSchema);
