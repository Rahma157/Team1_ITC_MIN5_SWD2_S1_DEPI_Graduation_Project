/**
 * Patient JSON for the frontend.
 * Contract fields stay as ids (user, doctors = ids) and we ADD readable info next to them:
 *   name, email            (from the populated user)
 *   doctorsInfo            (only when doctors were populated)
 */
exports.serializePatient = (patientDoc) => {
  const p = patientDoc.toJSON();
  const u = patientDoc.user && patientDoc.user._id ? patientDoc.user : null;
  const out = { ...p, user: String(u ? u._id : patientDoc.user) };
  if (u) {
    out.name = u.name;
    out.email = u.email;
  }
  const docsPopulated = patientDoc.doctors.length && patientDoc.doctors[0]._id;
  if (docsPopulated) {
    out.doctors = patientDoc.doctors.map((d) => String(d._id));
    out.doctorsInfo = patientDoc.doctors.map((d) => ({
      id: String(d._id), name: d.name, email: d.email, specialty: d.specialty, phone: d.phone,
    }));
  } else {
    out.doctors = patientDoc.doctors.map(String);
  }
  return out;
};

/** Medical records: contract fields stay ids; readable info is ADDED (doctorInfo, orderedByInfo, patientInfo). */
const populated = (v) => (v && v._id ? v : null);
exports.serializeRecord = (doc) => {
  const doctor = populated(doc.doctor);
  const orderedBy = populated(doc.orderedBy);
  const patient = populated(doc.patient);
  const j = doc.toJSON();
  if (doctor) { j.doctor = String(doctor._id); j.doctorInfo = { id: String(doctor._id), name: doctor.name, specialty: doctor.specialty }; }
  if (orderedBy) { j.orderedBy = String(orderedBy._id); j.orderedByInfo = { id: String(orderedBy._id), name: orderedBy.name }; }
  if (patient) {
    const u = populated(patient.user);
    j.patient = String(patient._id);
    j.patientInfo = { id: String(patient._id), name: u && u.name, email: u && u.email, phone: patient.phone };
  }
  return j;
};
exports.POPULATE = {
  doctor: { path: 'doctor', select: 'name specialty' },
  orderedBy: { path: 'orderedBy', select: 'name' },
  patient: { path: 'patient', select: 'user phone', populate: { path: 'user', select: 'name email' } },
};
