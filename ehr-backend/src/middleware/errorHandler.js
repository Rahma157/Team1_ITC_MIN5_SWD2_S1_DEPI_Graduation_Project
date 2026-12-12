const AppError = require('../utils/AppError');
const env = require('../config/env');

// Turn known library errors into AppError (so they get the right jSend shape + status code).
function normalize(err) {
  if (err.isOperational) return err;
  if (err.name === 'CastError') return new AppError(`Invalid ${err.path}: ${err.value}`, 400);
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return new AppError(errors[0]?.message || 'Invalid data', 400, errors);
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return new AppError(`${field === 'email' ? 'Email' : field} is already in use`, 400);
  }
  if (err.name === 'JsonWebTokenError') return new AppError('Invalid token. Please log in again', 401);
  if (err.name === 'TokenExpiredError') return new AppError('Your token has expired. Please log in again', 401);
  if (err.type === 'entity.parse.failed') return new AppError('Invalid JSON body', 400);
  if (err.type === 'entity.too.large') return new AppError('Request body is too large', 400);
  return err;
}

// 404 for unknown routes
exports.notFound = (req, res, next) =>
  next(new AppError(`Cannot ${req.method} ${req.originalUrl}`, 404));

// global error handler (must have 4 args)
// eslint-disable-next-line no-unused-vars
exports.errorHandler = (rawErr, req, res, next) => {
  const err = normalize(rawErr);

  if (err.isOperational && err.statusCode < 500) {
    const data = { message: err.message };
    if (err.errors) data.errors = err.errors;
    return res.status(err.statusCode).json({ status: 'fail', data });
  }

  // expected 5xx (e.g. 503: the AI provider is down / not configured): jSend "error" with our own safe message
  if (err.isOperational) return res.status(err.statusCode).json({ status: 'error', message: err.message });

  // 500 - unexpected. Never leak internals to the client.
  if (!env.isTest) console.error('UNEXPECTED ERROR:', rawErr);
  const body = { status: 'error', message: 'Something went wrong' };
  if (!env.isProd && !env.isTest) body.stack = rawErr.stack;
  return res.status(500).json(body);
};
