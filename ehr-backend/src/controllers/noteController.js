const Note = require('../models/Note');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const paginate = require('../utils/paginate');
const escapeRegex = require('../utils/escapeRegex');
const { patientFilter } = require('../utils/scope');
const { sendSuccess, sendList } = require('../utils/response');
const { serializeRecord, POPULATE } = require('./serializers');
const populate = [POPULATE.doctor, POPULATE.patient];

exports.list = catchAsync(async (req, res) => {
  const filter = await patientFilter(req);
  if (req.query.search) filter.text = new RegExp(escapeRegex(req.query.search), 'i');
  const { docs, pagination } = await paginate(Note, filter, req.query, { allowedSort: ['createdAt'], defaultSort: '-createdAt', populate });
  sendList(res, 'notes', docs.map(serializeRecord), pagination);
});
exports.create = catchAsync(async (req, res) => {
  const note = await Note.create({ text: req.body.text, patient: req.patient._id, doctor: req.user._id });
  res.locals.auditResourceId = String(note._id);
  await note.populate(populate);
  sendSuccess(res, 201, { note: serializeRecord(note) });
});
// a note belongs to its author: other doctors of the patient can read it, not change it
async function findMine(req) {
  const note = await Note.findOne({ _id: req.params.noteId, patient: req.patient._id });
  if (!note) throw new AppError('Note not found', 404);
  if (String(note.doctor) !== String(req.user._id)) throw new AppError('You can only change your own notes', 403);
  return note;
}
exports.update = catchAsync(async (req, res) => {
  const note = await findMine(req);
  note.text = req.body.text;
  await note.save();
  await note.populate(populate);
  sendSuccess(res, 200, { note: serializeRecord(note) });
});
exports.remove = catchAsync(async (req, res) => { await (await findMine(req)).deleteOne(); sendSuccess(res, 200, null); });
