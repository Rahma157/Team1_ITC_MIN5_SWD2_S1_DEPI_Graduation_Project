const LabResult = require('../models/LabResult');
const Medication = require('../models/Medication');
const catchAsync = require('../utils/catchAsync');
const { toFhirPatient, toFhirObservation, toFhirMedicationRequest, toBundle } = require('../fhir/mappers');

// FHIR clients expect raw FHIR JSON (not jSend) with the FHIR media type.
const send = (res, body) => res.status(200).type('application/fhir+json').send(JSON.stringify(body));
const baseUrl = (req) => `${req.protocol}://${req.get('host')}/api/v1/fhir`;

exports.getPatient = catchAsync(async (req, res) => {
  const patient = await req.patient.populate([{ path: 'user', select: 'name email isActive' }, { path: 'doctors', select: 'name' }]);
  send(res, toFhirPatient(patient));
});
exports.searchObservations = catchAsync(async (req, res) => {
  const labs = await LabResult.find({ patient: req.patient._id }).sort('-date').limit(200).populate({ path: 'orderedBy', select: 'name' });
  send(res, toBundle(labs.map(toFhirObservation), baseUrl(req)));
});
exports.searchMedicationRequests = catchAsync(async (req, res) => {
  const meds = await Medication.find({ patient: req.patient._id }).sort('-startDate').limit(200).populate({ path: 'doctor', select: 'name' });
  send(res, toBundle(meds.map(toFhirMedicationRequest), baseUrl(req)));
});
