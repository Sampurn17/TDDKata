const AppError = require('./AppError');

const validateEventData = (data) => {
  if (data.ticket_price !== undefined) {
    if (typeof data.ticket_price !== 'number' || data.ticket_price < 0) {
      throw new AppError('ticket_price must be a non-negative number', 400);
    }
  }

  if (data.seats_available !== undefined) {
    if (!Number.isInteger(data.seats_available) || data.seats_available < 0) {
      throw new AppError('seats_available must be a non-negative integer', 400);
    }
  }
};

const validateSeatsInput = (seats) => {
  if (typeof seats !== 'number' || !Number.isInteger(seats) || seats <= 0) {
    throw new AppError('seats must be a positive integer', 400);
  }
};

module.exports = { validateEventData, validateSeatsInput };
