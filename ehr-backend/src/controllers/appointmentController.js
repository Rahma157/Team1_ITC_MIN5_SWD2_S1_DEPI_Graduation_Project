const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const paginate = require('../utils/paginate');
const { patientFilter } = require('../utils/scope');
const { sendSuccess, sendList } = require('../utils/response');
const { serializeRecord, POPULATE } = require('./serializers');
const populate = [POPULATE.doctor, POPULATE.patient];

exports.list = catchAsync(async (req, res) => {
  const { status, from, to } = req.query;
  const filter = await patientFilter(req);
  if (req.user.role === 'doctor' && !req.patient) filter.doctor = req.user._id;
  if (status) filter.status = status;
  if (from || to) filter.date = { ...(from && { $gte: from }), ...(to && { $lte: to }) };
  const { docs, pagination } = await paginate(Appointment, filter, req.query, { allowedSort: ['date', 'status', 'createdAt'], defaultSort: '-date', populate });
  sendList(res, 'appointments', docs.map(serializeRecord), pagination);
});
exports.create = catchAsync(async (req, res) => {
  const appt = await Appointment.create({ ...req.body, patient: req.patient._id, doctor: req.user._id });
  res.locals.auditResourceId = String(appt._id);
  await appt.populate(populate);
  sendSuccess(res, 201, { appointment: serializeRecord(appt) });
});
async function findOwn(req) {
  const appt = await Appointment.findOne({ _id: req.params.appointmentId, patient: req.patient._id });
  if (!appt) throw new AppError('Appointment not found', 404);
  return appt;
}
exports.update = catchAsync(async (req, res) => {
  const appt = await findOwn(req);
  appt.set(req.body);
  await appt.save();
  await appt.populate(populate);
  sendSuccess(res, 200, { appointment: serializeRecord(appt) });
});
exports.remove = catchAsync(async (req, res) => { await (await findOwn(req)).deleteOne(); sendSuccess(res, 200, null); });

// patient side (additive): book with ANY active doctor / cancel.
// Booking creates the care relationship: the doctor is added to the patient's doctors list,
// so from then on he can open the file, message the patient, etc. (same rules as before).
exports.bookMine = catchAsync(async (req, res, next) => {
  const { doctor, date, reason } = req.body;
  const doc = await User.findOne({ _id: doctor, role: 'doctor', isActive: true }).select('_id');
  if (!doc) return next(new AppError('Doctor not found', 404));
  if (date.getTime() < Date.now()) return next(new AppError('Appointment date must be in the future', 400));
  const appt = await Appointment.create({ patient: req.patient._id, doctor: doc._id, date, reason });
  await Patient.updateOne({ _id: req.patient._id }, { $addToSet: { doctors: doc._id } });
  res.locals.auditResourceId = String(appt._id);
  await appt.populate(populate);
  sendSuccess(res, 201, { appointment: serializeRecord(appt) });
});
exports.cancelMine = catchAsync(async (req, res, next) => {
  const appt = await findOwn(req);
  if (appt.status !== 'scheduled') return next(new AppError('Only a scheduled appointment can be cancelled', 400));
  appt.status = 'cancelled';
  await appt.save();
  await appt.populate(populate);
  sendSuccess(res, 200, { appointment: serializeRecord(appt) });
});
