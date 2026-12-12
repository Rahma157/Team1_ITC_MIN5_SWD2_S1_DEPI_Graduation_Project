/**
 * Operational error (expected: bad input, no access, not found...).
 * 4xx  -> jSend "fail"   |   5xx -> jSend "error"
 */
class AppError extends Error {
  constructor(message, statusCode = 500, errors) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;
    if (errors) this.errors = errors; // validation details (additive to the contract)
    Error.captureStackTrace(this, this.constructor);
  }
}
module.exports = AppError;
