const mongoose = require('mongoose');
const Message = require('../models/Message');
const Patient = require('../models/Patient');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const paginate = require('../utils/paginate');
const { sendSuccess, sendList } = require('../utils/response');
const { serializeRecord, POPULATE } = require('./serializers');

const populate = [POPULATE.doctor, POPULATE.patient];
const linked = (patient, doctorId) => patient.doctors.some((d) => String(d) === String(doctorId));
const short = (m) => m && { id: String(m._id), sender: m.sender, text: m.text, createdAt: m.createdAt };

// which doctor is this thread with? patient: ?doctor=<id> (must be one of HIS doctors) | doctor: himself
function threadDoctor(req) {
  if (req.user.role === 'doctor') return req.user._id;
  const id = req.query.doctor;
  if (!id) throw new AppError('doctor is required', 400);
  if (!linked(req.patient, id)) throw new AppError('You can only message your own doctors', 403);
  return id;
}

// GET /me/messages?doctor=:id   |   GET /patients/:id/messages      (latest 100, oldest first; opening it marks incoming as read)
exports.thread = catchAsync(async (req, res) => {
  const filter = { patient: req.patient._id, doctor: threadDoctor(req) };
  const { docs, pagination } = await paginate(Message, filter, { ...req.query, sort: '-createdAt' }, { allowedSort: ['createdAt'], defaultSort: '-createdAt', populate });
  const incoming = req.user.role === 'doctor' ? 'patient' : 'doctor';
  await Message.updateMany({ ...filter, sender: incoming, readAt: { $exists: false } }, { readAt: new Date() });
  sendList(res, 'messages', docs.reverse().map(serializeRecord), pagination);
});

// POST /me/messages {doctor, text}   |   POST /patients/:id/messages {text}
exports.send = catchAsync(async (req, res) => {
  const isDoctor = req.user.role === 'doctor';
  const doctor = isDoctor ? req.user._id : req.body.doctor;
  if (!isDoctor && !linked(req.patient, doctor)) throw new AppError('You can only message your own doctors', 403);
  const msg = await Message.create({ patient: req.patient._id, doctor, sender: isDoctor ? 'doctor' : 'patient', text: req.body.text });
  res.locals.auditResourceId = String(msg._id);
  await msg.populate(populate);
  sendSuccess(res, 201, { message: serializeRecord(msg) });
});

// GET /me/conversations -> one entry per linked doctor
exports.conversationsMine = catchAsync(async (req, res) => {
  const p = await Patient.findById(req.patient._id).populate({ path: 'doctors', select: 'name specialty' });
  const [last, unread] = await Promise.all([
    Message.aggregate([{ $match: { patient: req.patient._id } }, { $sort: { createdAt: -1 } }, { $group: { _id: '$doctor', last: { $first: '$$ROOT' } } }]),
    Message.aggregate([{ $match: { patient: req.patient._id, sender: 'doctor', readAt: { $exists: false } } }, { $group: { _id: '$doctor', n: { $sum: 1 } } }]),
  ]);
  const lastBy = Object.fromEntries(last.map((x) => [String(x._id), x.last]));
  const unreadBy = Object.fromEntries(unread.map((x) => [String(x._id), x.n]));
  const conversations = p.doctors.map((d) => ({
    doctor: { id: String(d._id), name: d.name, specialty: d.specialty },
    lastMessage: short(lastBy[String(d._id)]) || null,
    unread: unreadBy[String(d._id)] || 0,
  }));
  conversations.sort((a, b) => new Date(b.lastMessage?.createdAt || 0) - new Date(a.lastMessage?.createdAt || 0));
  sendSuccess(res, 200, { conversations });
});

// GET /doctor/conversations -> one entry per patient of this doctor
exports.conversationsDoctor = catchAsync(async (req, res) => {
  const patients = await Patient.find({ doctors: req.user._id }).populate({ path: 'user', select: 'name email' });
  const ids = patients.map((p) => p._id);
  const me = new mongoose.Types.ObjectId(String(req.user._id));
  const [last, unread] = await Promise.all([
    Message.aggregate([{ $match: { doctor: me, patient: { $in: ids } } }, { $sort: { createdAt: -1 } }, { $group: { _id: '$patient', last: { $first: '$$ROOT' } } }]),
    Message.aggregate([{ $match: { doctor: me, patient: { $in: ids }, sender: 'patient', readAt: { $exists: false } } }, { $group: { _id: '$patient', n: { $sum: 1 } } }]),
  ]);
  const lastBy = Object.fromEntries(last.map((x) => [String(x._id), x.last]));
  const unreadBy = Object.fromEntries(unread.map((x) => [String(x._id), x.n]));
  const conversations = patients.map((p) => ({
    patient: { id: String(p._id), name: p.user?.name, email: p.user?.email },
    lastMessage: short(lastBy[String(p._id)]) || null,
    unread: unreadBy[String(p._id)] || 0,
  }));
  conversations.sort((a, b) => new Date(b.lastMessage?.createdAt || 0) - new Date(a.lastMessage?.createdAt || 0));
  sendSuccess(res, 200, { conversations });
});
