const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  if (err.name === 'CastError') status = 400;
  if (err.name === 'ValidationError') status = 400;
  res.status(status).json({ message: err.message || 'Internal server error' });
};

module.exports = { asyncHandler, errorHandler };
