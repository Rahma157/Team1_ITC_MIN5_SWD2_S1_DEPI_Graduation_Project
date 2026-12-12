/**
 * TEMPLATE ENTITY (Person 2: copy this shape for LabResult / Medication / Appointment / Note)
 *   route  ->  validate  ->  [auth + audit + checkPatientAccess already applied by the router]  ->  controller
 *   controller: catchAsync + paginate + sendSuccess / sendList only. No try/catch, no manual res.json.
 */
const Patient = require('../models/Patient');
const User = require('../models/User');
const catchAsync = require('../utils/catchAsync');
const paginate = require('../utils/paginate');
const escapeRegex = require('../utils/escapeRegex');
const { sendSuccess, sendList } = require('../utils/response');
const { serializePatient } = require('./serializers');

// GET /me/profile   (patient - own data; req.patient set by checkPatientAccess from the token)
exports.getMyProfile = catchAsync(async (req, res) => {
  const patient = await req.patient.populate([
    { path: 'user', select: 'name email' },
    { path: 'doctors', select: 'name email specialty phone' },
  ]);
  sendSuccess(res, 200, { patient: serializePatient(patient) });
});

// GET /me/doctors   (patient - every ACTIVE doctor on the platform, to browse by specialty and book)
exports.listDoctorDirectory = catchAsync(async (req, res) => {
  const doctors = await User.find({ role: 'doctor', isActive: true }).select('name specialty phone').sort({ specialty: 1, name: 1 }).limit(500);
  const mine = new Set(req.patient.doctors.map(String));
  sendSuccess(res, 200, {
    doctors: doctors.map((d) => ({ id: String(d._id), name: d.name, specialty: d.specialty || null, phone: d.phone || null, isMine: mine.has(String(d._id)) })),
  });
});

// GET /doctor/patients?search=&page=&limit=&sort=   (doctor - only their own patients)
exports.listMyPatients = catchAsync(async (req, res) => {
  const filter = { doctors: req.user._id };

  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search), 'i');
    const users = await User.find({ role: 'patient', $or: [{ name: rx }, { email: rx }] }).select('_id');
    filter.user = { $in: users.map((u) => u._id) };
  }

  const { docs, pagination } = await paginate(Patient, filter, req.query, {
    allowedSort: ['createdAt', 'dateOfBirth'],
    defaultSort: '-createdAt',
    populate: { path: 'user', select: 'name email' },
  });

  sendList(res, 'patients', docs.map(serializePatient), pagination);
});

// GET /patients/:id   (doctor - req.patient already verified by checkPatientAccess)
exports.getPatientFile = catchAsync(async (req, res) => {
  const patient = await req.patient.populate([
    { path: 'user', select: 'name email' },
    { path: 'doctors', select: 'name email specialty phone' },
  ]);
  sendSuccess(res, 200, { patient: serializePatient(patient) });
});

const POP = [
  { path: 'user', select: 'name email' },
  { path: 'doctors', select: 'name email specialty phone' },
];

// PATCH /me/profile  (patient edits his OWN demographics - not medical records)
exports.updateMyProfile = catchAsync(async (req, res) => {
  const { name, ...fields } = req.body;
  if (name !== undefined) await User.findByIdAndUpdate(req.user._id, { name }, { runValidators: true });
  req.patient.set(fields);
  await req.patient.save();
  sendSuccess(res, 200, { patient: serializePatient(await req.patient.populate(POP)) });
});

// PATCH /patients/:id  (doctor - allergies, chronic conditions, history)
exports.updateClinical = catchAsync(async (req, res) => {
  req.patient.set(req.body);
  await req.patient.save();
  sendSuccess(res, 200, { patient: serializePatient(await req.patient.populate(POP)) });
});
