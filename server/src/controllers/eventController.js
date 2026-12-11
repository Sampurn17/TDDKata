const eventService = require('../services/eventService');
const { asyncHandler } = require('../middleware/errorHandler');

const createEvent = asyncHandler(async (req, res) => {
  const event = await eventService.createEvent(req.body);
  res.status(201).json(event);
});

const getUpcomingEvents = asyncHandler(async (req, res) => {
  const events = await eventService.getUpcomingEvents();
  res.json(events);
});

const searchEvents = asyncHandler(async (req, res) => {
  const events = await eventService.searchEvents(req.query);
  res.json(events);
});

const getEventById = asyncHandler(async (req, res) => {
  const event = await eventService.getEventById(req.params.id);
  res.json(event);
});

const updateEvent = asyncHandler(async (req, res) => {
  const event = await eventService.updateEvent(req.params.id, req.body);
  res.json(event);
});

const deleteEvent = asyncHandler(async (req, res) => {
  await eventService.deleteEvent(req.params.id);
  res.json({ message: 'Event deleted' });
});

const addSeats = asyncHandler(async (req, res) => {
  const event = await eventService.addSeats(req.params.id, req.body.seats);
  res.json(event);
});

module.exports = {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  addSeats,
};
