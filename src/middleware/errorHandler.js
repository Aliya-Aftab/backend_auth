// src/middleware/errorHandler.js

module.exports = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  if (message.includes('next is not a function') || message.includes('next')) {
    message = 'Validation or database hook execution conflict.';
    statusCode = 400;
  }

  // Handle Mongoose duplicate key error (e.g., duplicate email registration)
  if (err.code === 11000) {
    statusCode = 400;
    message = 'Email already exists. Please use another one.';
  }

  return res.status(statusCode).json({
    status: 'fail',
    message: message
  });
};