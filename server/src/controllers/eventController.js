const eventService = require('../services/eventService');

const handleError = (res, err) => {
  res.status(err.status || 400).json({ message: err.message });
};

const createEvent = async (req, res) => {
  try {
    const event = await eventService.createEvent(req.body);
    res.status(201).json(event);
  } catch (err) {
    handleError(res, err);
  }
};

const getUpcomingEvents = async (req, res) => {
  try {
    const events = await eventService.getUpcomingEvents();
    res.json(events);
  } catch (err) {
    handleError(res, err);
  }
};

const searchEvents = async (req, res) => {
  try {
    const events = await eventService.searchEvents(req.query);
    res.json(events);
  } catch (err) {
    handleError(res, err);
  }
};

const updateEvent = async (req, res) => {
  try {
    const event = await eventService.updateEvent(req.params.id, req.body);
    res.json(event);
  } catch (err) {
    handleError(res, err);
  }
};

const deleteEvent = async (req, res) => {
  try {
    await eventService.deleteEvent(req.params.id);
    res.json({ message: 'Event deleted' });
  } catch (err) {
    handleError(res, err);
  }
};

const addSeats = async (req, res) => {
  try {
    const event = await eventService.addSeats(req.params.id, req.body.seats);
    res.json(event);
  } catch (err) {
    handleError(res, err);
  }
};

module.exports = {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
  addSeats,
};
