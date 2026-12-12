const mongoose = require('mongoose');
const Patient = require('../models/Patient');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

/**
 * THE ownership check - one middleware for every route that touches a patient's data.
 * (Never re-implement this inside a controller.)
 *
 *  patient : always their OWN record. The id comes from the token, never from the URL.
 *            If a patient id is present in the URL/query and it is not theirs -> 403.
 *  doctor  : only if the patient's `doctors` list contains the doctor, otherwise 403.
 *  admin   : never sees medical content -> 403.
 *
 * Patient id source (first found): req.params.id  |  req.query.patient
 * On success: req.patient = the Patient document.
 *
 * Doctors get 403 (not 404) both for "not your patient" and "no such patient",
 * so a doctor can't probe which ids exist.
 */
const DENIED = 'You do not have access to this patient';

exports.checkPatientAccess = catchAsync(async (req, res, next) => {
  const { user } = req;
  const requestedId = req.params.id || req.query.patient;

  if (user.role === 'patient') {
    const own = await Patient.findOne({ user: user._id });
    if (!own) return next(new AppError('Patient profile not found', 404));
    if (requestedId && String(requestedId) !== String(own._id)) {
      return next(new AppError(DENIED, 403));
    }
    req.patient = own;
    return next();
  }

  if (user.role === 'doctor') {
    if (!requestedId) return next(new AppError('Patient id is required', 400));
    if (!mongoose.isValidObjectId(requestedId)) return next(new AppError(DENIED, 403));

    const patient = await Patient.findById(requestedId);
    const assigned = patient && patient.doctors.some((d) => String(d) === String(user._id));
    if (!assigned) return next(new AppError(DENIED, 403));

    req.patient = patient;
    return next();
  }

  // admin (or anything else)
  return next(new AppError(DENIED, 403));
});
