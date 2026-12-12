const bcrypt = require('bcryptjs');
const env = require('../config/env');
const User = require('../models/User');
const Patient = require('../models/Patient');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { signToken } = require('../utils/token');
const { sendSuccess } = require('../utils/response');

const authResponse = (res, statusCode, user) =>
  sendSuccess(res, statusCode, { token: signToken(user._id), user });

// A real hash used to burn the same CPU time when the email doesn't exist (prevents user enumeration by timing).
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', env.bcryptRounds);

exports.register = catchAsync(async (req, res) => {
  const { name, email, password, dateOfBirth, gender, bloodType } = req.body;

  // role is ALWAYS patient here - doctors/admins are created by an admin or the seed.
  const user = await User.create({ name, email, password, role: 'patient' });
  try {
    await Patient.create({ user: user._id, dateOfBirth, gender, bloodType });
  } catch (err) {
    await User.findByIdAndDelete(user._id); // keep User/Patient consistent
    throw err;
  }

  authResponse(res, 201, user);
});

exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');

  const ok = user
    ? await user.correctPassword(password)
    : await bcrypt.compare(password, DUMMY_HASH).then(() => false);

  // Same generic message for "no such email" and "wrong password".
  if (!ok) return next(new AppError('Email or password is incorrect', 401));
  if (!user.isActive) return next(new AppError('This account has been disabled', 403));

  user.password = undefined;
  authResponse(res, 200, user);
});

exports.getMe = (req, res) => sendSuccess(res, 200, { user: req.user });

exports.updatePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.correctPassword(currentPassword))) {
    return next(new AppError('Current password is incorrect', 401));
  }

  user.password = newPassword;
  user.passwordChangedAt = new Date(); // tokens issued before this moment become invalid
  await user.save();
  user.password = undefined;

  authResponse(res, 200, user); // fresh token
});

// PATCH /auth/me (additive) - own name / phone (+ specialty for a doctor). Role, email, active flag can NOT change here.
exports.updateMe = catchAsync(async (req, res) => {
  const { name, phone, specialty } = req.body;
  const user = await User.findById(req.user._id);
  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (specialty !== undefined && user.role === 'doctor') user.specialty = specialty;
  await user.save();
  sendSuccess(res, 200, { user });
});
