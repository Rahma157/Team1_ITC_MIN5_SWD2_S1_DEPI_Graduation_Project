const mongoose = require('mongoose');
const AuditLog = require('../models/AuditLog');

const ACTION_BY_METHOD = { GET: 'READ', POST: 'CREATE', PUT: 'UPDATE', PATCH: 'UPDATE', DELETE: 'DELETE' };

// first URL segment after the patient id  ->  resource name stored in the log
const RESOURCE_BY_SEGMENT = {
  profile: 'Patient',
  'lab-results': 'LabResult',
  medications: 'Medication',
  appointments: 'Appointment',
  notes: 'Note',
  messages: 'Message',
};

const validId = (v) => (v && mongoose.isValidObjectId(v) ? String(v) : undefined);

function write(req, res, { resource, resourceId, patient }) {
  if (!req.user) return;
  AuditLog.create({
    user: req.user._id,
    action: ACTION_BY_METHOD[req.method] || 'READ',
    resource,
    resourceId: resourceId || res.locals.auditResourceId,
    patient: patient || (req.patient && req.patient._id),
    ip: req.ip,
    statusCode: res.statusCode,
  }).catch((err) => console.error('Audit log write failed:', err.message));
}

/**
 * Explicit audit middleware.  Put it BEFORE checkPatientAccess so denied (403) attempts are logged too.
 *
 *   audit('User', { idParam: 'id' })              // admin touching a user
 *   audit('Patient', { patientParam: 'id' })      // FHIR / admin routes with an explicit patient id
 *
 * The log is written when the response finishes (so it records the final status code).
 * In a controller that creates something you can set  res.locals.auditResourceId = doc.id.
 */
exports.audit = (resource, { idParam, patientParam } = {}) => (req, res, next) => {
  res.on('finish', () =>
    write(req, res, {
      resource,
      resourceId: idParam ? req.params[idParam] : undefined,
      patient: validId(patientParam ? req.params[patientParam] || req.query[patientParam] : undefined),
    })
  );
  next();
};

/**
 * Automatic audit for routers mounted so that req.path is the part AFTER the patient id:
 *   router.use('/:id', auditPatientRecord, checkPatientAccess)   // /patients/:id/...
 *   router.use(auditPatientRecord, checkPatientAccess)           // /me/...
 *
 * Works out the resource from the path:  /lab-results/6740...  -> LabResult, resourceId 6740...
 * Person 2: you get logging for FREE on every new nested route - just add the segment to RESOURCE_BY_SEGMENT.
 */
exports.auditPatientRecord = (req, res, next) => {
  const [segment, second] = req.path.split('/').filter(Boolean);
  const resource = RESOURCE_BY_SEGMENT[segment] || 'Patient';
  const patientFromUrl = validId(req.params.id || req.query.patient);

  res.on('finish', () =>
    write(req, res, { resource, resourceId: validId(second), patient: patientFromUrl })
  );
  next();
};

exports.RESOURCE_BY_SEGMENT = RESOURCE_BY_SEGMENT;
