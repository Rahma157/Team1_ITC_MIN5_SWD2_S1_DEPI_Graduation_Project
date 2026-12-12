const User = require('../models/User');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { verifyToken } = require('../utils/token');

/** 401 = not logged in / bad token.  Attaches req.user. */
exports.protect = catchAsync(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(new AppError('You are not logged in. Please log in to get access', 401));
  }

  const decoded = verifyToken(token); // JsonWebTokenError / TokenExpiredError -> 401 in errorHandler

  const user = await User.findById(decoded.id).select('+passwordChangedAt');
  if (!user) return next(new AppError('The user belonging to this token no longer exists', 401));
  if (!user.isActive) return next(new AppError('This account has been disabled', 401));
  if (user.changedPasswordAfter(decoded.iat)) {
    return next(new AppError('Password was changed recently. Please log in again', 401));
  }

  req.user = user;
  next();
});

/** 403 = logged in but role not allowed.  Usage: restrictTo('doctor') */
exports.restrictTo = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return next(new AppError('You do not have permission to perform this action', 403));
  }
  next();
};
