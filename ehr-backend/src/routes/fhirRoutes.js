/** /api/v1/fhir/* - READ ONLY. patient (own data) and doctor (his patients); admin never reaches medical content. */
const router = require('express').Router();
const { z } = require('zod');
const { protect, restrictTo } = require('../middleware/auth');
const { audit } = require('../middleware/audit');
const { checkPatientAccess } = require('../middleware/checkPatientAccess');
const { validate } = require('../middleware/validate');
const { objectId } = require('../validators/common');
const fhir = require('../controllers/fhirController');

const searchQuery = { query: z.object({ patient: objectId('patient id').optional() }) };
router.use(protect, restrictTo('patient', 'doctor'));
router.get('/Patient/:id', audit('Patient', { patientParam: 'id' }), checkPatientAccess, fhir.getPatient);
router.get('/Observation', validate(searchQuery), audit('LabResult', { patientParam: 'patient' }), checkPatientAccess, fhir.searchObservations);
router.get('/MedicationRequest', validate(searchQuery), audit('Medication', { patientParam: 'patient' }), checkPatientAccess, fhir.searchMedicationRequests);
module.exports = router;
