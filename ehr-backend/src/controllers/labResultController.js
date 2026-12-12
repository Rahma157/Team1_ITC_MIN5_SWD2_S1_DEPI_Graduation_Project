const LabResult = require('../models/LabResult');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const paginate = require('../utils/paginate');
const escapeRegex = require('../utils/escapeRegex');
const { patientFilter } = require('../utils/scope');
const { sendSuccess, sendList } = require('../utils/response');
const { serializeRecord, POPULATE } = require('./serializers');
const populate = [POPULATE.orderedBy, POPULATE.patient];

exports.list = catchAsync(async (req, res) => {
  const { status, search, from, to } = req.query;
  const filter = await patientFilter(req);
  if (status) filter.status = status;
  if (search) filter.testName = new RegExp(escapeRegex(search), 'i');
  if (from || to) filter.date = { ...(from && { $gte: from }), ...(to && { $lte: to }) };
  const { docs, pagination } = await paginate(LabResult, filter, req.query, { allowedSort: ['date', 'testName', 'value', 'status'], defaultSort: '-date', populate });
  sendList(res, 'labResults', docs.map(serializeRecord), pagination);
});

exports.create = catchAsync(async (req, res) => {
  const lab = await LabResult.create({ ...req.body, patient: req.patient._id, orderedBy: req.user._id });
  res.locals.auditResourceId = String(lab._id);
  await lab.populate(populate);
  sendSuccess(res, 201, { labResult: serializeRecord(lab) });
});

async function findOwn(req) {
  const lab = await LabResult.findOne({ _id: req.params.labId, patient: req.patient._id });
  if (!lab) throw new AppError('Lab result not found', 404);
  return lab;
}
exports.update = catchAsync(async (req, res) => {
  const lab = await findOwn(req);
  lab.set(req.body);
  await lab.save(); // status recomputed by the model
  await lab.populate(populate);
  sendSuccess(res, 200, { labResult: serializeRecord(lab) });
});
exports.remove = catchAsync(async (req, res) => { await (await findOwn(req)).deleteOne(); sendSuccess(res, 200, null); });
