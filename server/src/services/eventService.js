const Event = require('../models/Event');
const AppError = require('../utils/AppError');
const { validateEventData, validateSeatsInput } = require('../utils/validateEvent');

const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const createEvent = async (data) => {
  validateEventData(data);
  const existing = await Event.findOne({ event_code: data.event_code });
  if (existing) {
    throw new AppError('Duplicate event_code', 400);
  }
  return Event.create(data);
};

const getUpcomingEvents = async () => {
  return Event.find({ date_time: { $gte: new Date() } }).sort({ date_time: 1 });
};

const searchEvents = async ({ name, venue, category, startDate, endDate, minPrice, maxPrice, sort }) => {
  const filter = { date_time: { $gte: new Date() } };
  if (name) filter.name = new RegExp(escapeRegExp(name), 'i');
  if (venue) filter.venue = new RegExp(escapeRegExp(venue), 'i');
  if (category) filter.category = category;

  if (startDate || endDate) {
    if (!filter.date_time) filter.date_time = {};
    if (startDate) filter.date_time.$gte = new Date(startDate);
    if (endDate) filter.date_time.$lte = new Date(endDate);
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.ticket_price = {};
    if (minPrice !== undefined) filter.ticket_price.$gte = Number(minPrice);
    if (maxPrice !== undefined) filter.ticket_price.$lte = Number(maxPrice);
  }

  const sortMap = {
    upcoming: { date_time: 1 },
    price_asc: { ticket_price: 1 },
    price_desc: { ticket_price: -1 },
  };

  return Event.find(filter).sort(sortMap[sort] || {});
};

const getEventById = async (id) => {
  const event = await Event.findById(id);
  if (!event) throw new AppError('Event not found', 404);
  return event;
};

const updateEvent = async (id, data) => {
  validateEventData(data);
  if (data.event_code) {
    const existing = await Event.findOne({ event_code: data.event_code, _id: { $ne: id } });
    if (existing) {
      throw new AppError('Duplicate event_code', 400);
    }
  }
  const event = await Event.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!event) throw new AppError('Event not found', 404);
  return event;
};

const deleteEvent = async (id) => {
  const event = await Event.findByIdAndDelete(id);
  if (!event) throw new AppError('Event not found', 404);
  return event;
};

const addSeats = async (id, seats) => {
  validateSeatsInput(seats);
  const event = await Event.findByIdAndUpdate(
    id,
    { $inc: { seats_available: Number(seats) } },
    { new: true }
  );
  if (!event) throw new AppError('Event not found', 404);
  return event;
};

module.exports = {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  addSeats,
};
