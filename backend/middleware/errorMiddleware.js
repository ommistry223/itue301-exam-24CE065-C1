/**
 * Handles requests to undefined API routes (404 Not Found).
 */
function notFoundHandler(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

/**
 * Global error-handling middleware.
 * Normalizes Mongoose validation, duplicate key, cast, JWT, and unexpected errors
 * without exposing stack traces in production.
 */
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  // Mongoose schema validation failure
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(', ');
  }

  // Invalid MongoDB ObjectId cast
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path} identifier`;
  }

  // MongoDB duplicate key constraint violation
  if (err.code === 11000) {
    statusCode = 409;
    if (err.keyPattern && err.keyPattern.email) {
      message = 'Email is already registered';
    } else if (
      err.keyPattern &&
      err.keyPattern.doctorId &&
      err.keyPattern.date &&
      err.keyPattern.timeSlot
    ) {
      message = 'This appointment slot is already booked';
    } else {
      message = 'Duplicate resource conflict';
    }
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid or expired authentication token';
  }

  // Avoid leaking internal error details in production on 500s
  if (statusCode === 500 && process.env.NODE_ENV === 'production') {
    message = 'Internal server error';
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
