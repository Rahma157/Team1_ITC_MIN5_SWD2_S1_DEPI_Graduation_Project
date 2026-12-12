const User = require('../models/User');
const Patient = require('../models/Patient');
const AuditLog = require('../models/AuditLog');
const Appointment = require('../models/Appointment');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const paginate = require('../utils/paginate');
const escapeRegex = require('../utils/escapeRegex');
const { sendSuccess, sendList } = require('../utils/response');
const { serializePatient, serializeRecord, POPULATE } = require('./serializers');

// GET /admin/users?role=&isActive=&search=&page=&limit=&sort=
exports.listUsers = catchAsync(async (req, res) => {
  const { role, isActive, search } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (isActive) filter.isActive = isActive === 'true';
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: rx }, { email: rx }];
  }

  const { docs, pagination } = await paginate(User, filter, req.query, {
    allowedSort: ['createdAt', 'name', 'email', 'role'],
    defaultSort: '-createdAt',
  });
  sendList(res, 'users', docs, pagination);
});

// POST /admin/users   (create doctor or admin)
exports.createUser = catchAsync(async (req, res) => {
  const { name, email, password, role } = req.body;
  const user = await User.create({ name, email, password, role });
  res.locals.auditResourceId = String(user._id);
  sendSuccess(res, 201, { user });
});

// PATCH /admin/users/:id   (activate / deactivate, change role, rename)
exports.updateUser = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { name, isActive, role } = req.body;

  if (String(id) === String(req.user._id) && (isActive !== undefined || role !== undefined)) {
    return next(new AppError('You cannot change your own role or active status', 400));
  }

  const user = await User.findById(id);
  if (!user) return next(new AppError('User not found', 404));

  const previousRole = user.role;
  if (name !== undefined) user.name = name;
  if (isActive !== undefined) user.isActive = isActive;
  if (role !== undefined) user.role = role;
  await user.save();

  if (role && role !== previousRole) {
    // a user that stops being a doctor must lose access to his patients
    if (previousRole === 'doctor') await Patient.updateMany({ doctors: user._id }, { $pull: { doctors: user._id } });
    // a user that becomes a patient needs a patient profile
    if (role === 'patient') await Patient.updateOne({ user: user._id }, { $setOnInsert: { user: user._id } }, { upsert: true });
  }

  sendSuccess(res, 200, { user });
});

// PATCH /admin/patients/:id/doctors   body: { "doctors": ["<doctorUserId>", ...] }  (replaces the list)
exports.setPatientDoctors = catchAsync(async (req, res, next) => {
  const patient = await Patient.findById(req.params.id);
  if (!patient) return next(new AppError('Patient not found', 404));

  const ids = [...new Set(req.body.doctors)];
  const found = await User.countDocuments({ _id: { $in: ids }, role: 'doctor', isActive: true });
  if (found !== ids.length) {
    return next(new AppError('All doctors must be existing, active users with role doctor', 400));
  }

  patient.doctors = ids;
  await patient.save();
  await patient.populate([
    { path: 'user', select: 'name email' },
    { path: 'doctors', select: 'name email specialty phone' },
  ]);
  sendSuccess(res, 200, { patient: serializePatient(patient) });
});

// GET /admin/audit-logs?user=&patient=&action=&resource=&from=&to=&page=&limit=
exports.listAuditLogs = catchAsync(async (req, res) => {
  const { user, patient, action, resource, from, to } = req.query;
  const filter = {};
  if (user) filter.user = user;
  if (patient) filter.patient = patient;
  if (action) filter.action = action;
  if (resource) filter.resource = resource;
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = from;
    if (to) filter.createdAt.$lte = to;
  }

  const { docs, pagination } = await paginate(AuditLog, filter, req.query, {
    allowedSort: ['createdAt', 'action', 'resource'],
    defaultSort: '-createdAt',
    populate: [
      { path: 'user', select: 'name email role' },
      { path: 'patient', select: 'user', populate: { path: 'user', select: 'name' } },
    ],
  });

  // Contract fields (user, patient) stay ids; readable names are ADDED as userInfo / patientInfo.
  const logs = docs.map((d) => {
    const j = d.toJSON();
    return {
      ...j,
      user: d.user ? String(d.user._id) : null,
      patient: d.patient ? String(d.patient._id) : undefined,
      userInfo: d.user ? { name: d.user.name, email: d.user.email, role: d.user.role } : null,
      patientInfo: d.patient && d.patient.user ? { name: d.patient.user.name } : undefined,
    };
  });

  sendList(res, 'auditLogs', logs, pagination);
});

// ---- Additive admin endpoints: the admin manages the SYSTEM, never sees medical content ----

// GET /admin/stats  (counts only)
exports.stats = catchAsync(async (req, res) => {
  const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(startOfDay.getTime() + 86400000);
  const weekAgo = new Date(Date.now() - 7 * 86400000);
  const [users, doctors, patients, admins, activeUsers, activeDoctors, newUsersThisWeek, total, scheduled, completed, cancelled, today, auditLogsToday] =
    await Promise.all([
      User.countDocuments(), User.countDocuments({ role: 'doctor' }), User.countDocuments({ role: 'patient' }), User.countDocuments({ role: 'admin' }),
      User.countDocuments({ isActive: true }), User.countDocuments({ role: 'doctor', isActive: true }), User.countDocuments({ createdAt: { $gte: weekAgo } }),
      Appointment.countDocuments(), Appointment.countDocuments({ status: 'scheduled' }), Appointment.countDocuments({ status: 'completed' }), Appointment.countDocuments({ status: 'cancelled' }),
      Appointment.countDocuments({ date: { $gte: startOfDay, $lt: endOfDay } }), AuditLog.countDocuments({ createdAt: { $gte: startOfDay } }),
    ]);
  sendSuccess(res, 200, { stats: { users, doctors, patients, admins, activeUsers, activeDoctors, newUsersThisWeek, appointments: { total, scheduled, completed, cancelled, today }, auditLogsToday } });
});

// GET /admin/patients  -> identities + linked doctors (no clinical data)
exports.listPatients = catchAsync(async (req, res) => {
  const filter = {};
  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search), 'i');
    const users = await User.find({ role: 'patient', $or: [{ name: rx }, { email: rx }] }).select('_id');
    filter.user = { $in: users.map((u) => u._id) };
  }
  const { docs, pagination } = await paginate(Patient, filter, req.query, {
    allowedSort: ['createdAt'], defaultSort: '-createdAt',
    populate: [{ path: 'user', select: 'name email isActive' }, { path: 'doctors', select: 'name email specialty phone' }],
  });
  const patients = docs.map((d) => {
    const p = serializePatient(d);
    return { id: p.id, user: p.user, name: p.name, email: p.email, isActive: d.user ? d.user.isActive : undefined, doctors: p.doctors, doctorsInfo: p.doctorsInfo || [], createdAt: p.createdAt };
  });
  sendList(res, 'patients', patients, pagination);
});

// GET /admin/appointments  -> schedule only (the medical "reason" is stripped)
exports.listAppointments = catchAsync(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const { docs, pagination } = await paginate(Appointment, filter, req.query, { allowedSort: ['date', 'status', 'createdAt'], defaultSort: '-date', populate: [POPULATE.doctor, POPULATE.patient] });
  sendList(res, 'appointments', docs.map((d) => { const j = serializeRecord(d); delete j.reason; return j; }), pagination);
});
