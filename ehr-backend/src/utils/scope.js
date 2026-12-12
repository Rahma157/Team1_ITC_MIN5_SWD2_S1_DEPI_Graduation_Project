const Patient = require('../models/Patient');
/**
 * Which patients may this request read?
 *  - nested routes (/patients/:id/..., /me/...): req.patient was already verified by checkPatientAccess
 *  - the doctor's aggregated lists (/doctor/...): ONLY patients whose `doctors` contains this doctor.
 */
exports.patientFilter = async (req) => {
  if (req.patient) return { patient: req.patient._id };
  const mine = await Patient.find({ doctors: req.user._id }).select('_id');
  let ids = mine.map((p) => p._id);
  if (req.query.patient) ids = ids.filter((id) => String(id) === String(req.query.patient));
  return { patient: { $in: ids } };
};
