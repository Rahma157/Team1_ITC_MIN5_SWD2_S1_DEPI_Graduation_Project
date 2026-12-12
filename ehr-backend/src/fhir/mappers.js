/** FHIR R4 mappers (pure functions: Mongoose docs -> FHIR resources). 3 resource types: Patient, Observation, MedicationRequest. */
const SYSTEM = {
  obsCategory: 'http://terminology.hl7.org/CodeSystem/observation-category',
  interpretation: 'http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation',
  ucum: 'http://unitsofmeasure.org',
  bloodType: 'http://example.org/fhir/StructureDefinition/blood-type',
};
const id = (v) => String(v && v._id ? v._id : v);
const day = (d) => (d ? new Date(d).toISOString().slice(0, 10) : undefined);
const iso = (d) => (d ? new Date(d).toISOString() : undefined);
const clean = (o) => JSON.parse(JSON.stringify(o));

exports.toFhirPatient = (patient) => {
  const user = patient.user && patient.user._id ? patient.user : null;
  const name = user ? user.name : undefined;
  const parts = name ? name.trim().split(/\s+/) : [];
  const doctors = (patient.doctors || []).filter((d) => d && d._id);
  return clean({
    resourceType: 'Patient',
    id: id(patient),
    meta: { lastUpdated: iso(patient.updatedAt) },
    active: user ? user.isActive !== false : true,
    name: name ? [{ use: 'official', text: name, family: parts.length > 1 ? parts[parts.length - 1] : parts[0], given: parts.slice(0, -1) }] : undefined,
    telecom: [user && user.email && { system: 'email', value: user.email }, patient.phone && { system: 'phone', value: patient.phone }].filter(Boolean),
    gender: patient.gender || 'unknown',
    birthDate: day(patient.dateOfBirth),
    address: patient.address ? [{ text: patient.address }] : undefined,
    generalPractitioner: doctors.length ? doctors.map((d) => ({ reference: `Practitioner/${id(d)}`, display: d.name })) : undefined,
    extension: patient.bloodType ? [{ url: SYSTEM.bloodType, valueString: patient.bloodType }] : undefined,
  });
};

const INTERP = { normal: { code: 'N', display: 'Normal' }, high: { code: 'H', display: 'High' }, low: { code: 'L', display: 'Low' } };

exports.toFhirObservation = (lab) => {
  const unit = lab.unit || undefined;
  const orderedBy = lab.orderedBy && lab.orderedBy._id ? lab.orderedBy : null;
  const interp = INTERP[lab.status];
  return clean({
    resourceType: 'Observation',
    id: id(lab),
    status: 'final',
    category: [{ coding: [{ system: SYSTEM.obsCategory, code: 'laboratory', display: 'Laboratory' }] }],
    code: { text: lab.testName },
    subject: { reference: `Patient/${id(lab.patient)}` },
    effectiveDateTime: iso(lab.date),
    valueQuantity: { value: lab.value, unit, system: unit ? SYSTEM.ucum : undefined, code: unit },
    interpretation: interp ? [{ coding: [{ system: SYSTEM.interpretation, code: interp.code, display: interp.display }], text: interp.display }] : undefined,
    referenceRange: [{ low: { value: lab.referenceMin, unit }, high: { value: lab.referenceMax, unit } }],
    performer: orderedBy ? [{ reference: `Practitioner/${id(orderedBy)}`, display: orderedBy.name }] : undefined,
  });
};

exports.toFhirMedicationRequest = (med) => {
  const doctor = med.doctor && med.doctor._id ? med.doctor : null;
  const ended = med.endDate && new Date(med.endDate) < new Date();
  const status = !med.isActive ? 'stopped' : ended ? 'completed' : 'active';
  return clean({
    resourceType: 'MedicationRequest',
    id: id(med),
    status,
    intent: 'order',
    medicationCodeableConcept: { text: med.name },
    subject: { reference: `Patient/${id(med.patient)}` },
    authoredOn: iso(med.startDate),
    requester: doctor ? { reference: `Practitioner/${id(doctor)}`, display: doctor.name } : undefined,
    dosageInstruction: [{ text: `${med.dose} - ${med.frequency}` }],
    dispenseRequest: { validityPeriod: { start: iso(med.startDate), end: iso(med.endDate) } },
  });
};

exports.toBundle = (resources, base) =>
  clean({ resourceType: 'Bundle', type: 'searchset', total: resources.length, entry: resources.map((r) => ({ fullUrl: `${base}/${r.resourceType}/${r.id}`, resource: r })) });
