const Medication = require('../models/Medication');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const paginate = require('../utils/paginate');
const escapeRegex = require('../utils/escapeRegex');
const { patientFilter } = require('../utils/scope');
const { sendSuccess, sendList } = require('../utils/response');
const { serializeRecord, POPULATE } = require('./serializers');
const populate = [POPULATE.doctor, POPULATE.patient];

exports.list = catchAsync(async (req, res) => {
  const { isActive, search } = req.query;
  const filter = await patientFilter(req);
  if (isActive) filter.isActive = isActive === 'true';
  if (search) filter.name = new RegExp(escapeRegex(search), 'i');
  const { docs, pagination } = await paginate(Medication, filter, req.query, { allowedSort: ['startDate', 'name', 'createdAt'], defaultSort: '-startDate', populate });
  sendList(res, 'medications', docs.map(serializeRecord), pagination);
});
exports.create = catchAsync(async (req, res) => {
  const med = await Medication.create({ ...req.body, patient: req.patient._id, doctor: req.user._id });
  res.locals.auditResourceId = String(med._id);
  await med.populate(populate);
  sendSuccess(res, 201, { medication: serializeRecord(med) });
});
async function findOwn(req) {
  const med = await Medication.findOne({ _id: req.params.medId, patient: req.patient._id });
  if (!med) throw new AppError('Medication not found', 404);
  return med;
}
exports.update = catchAsync(async (req, res) => {
  const med = await findOwn(req);
  const { endDate, ...rest } = req.body;
  med.set(rest);
  if (endDate !== undefined) med.endDate = endDate === null ? undefined : endDate;
  await med.save();
  await med.populate(populate);
  sendSuccess(res, 200, { medication: serializeRecord(med) });
});
exports.remove = catchAsync(async (req, res) => { await (await findOwn(req)).deleteOne(); sendSuccess(res, 200, null); });
