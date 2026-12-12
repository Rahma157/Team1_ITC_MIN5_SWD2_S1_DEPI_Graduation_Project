/**
 * /api/v1/patients/:id/*   - DOCTOR only, and only for his own patients.
 *
 * The 3 lines of router.use below run for EVERY route under /patients/:id (including the ones Person 2 adds):
 *   1. protect + restrictTo('doctor')      -> 401 / 403 by role
 *   2. auditPatientRecord                  -> writes the Audit Log (who / what / which patient / when)
 *   3. checkPatientAccess                  -> 403 unless the patient's doctors list contains this doctor
 *
 * Person 2: create your own routers with express.Router({ mergeParams: true }) and mount them here:
 *     router.use('/:id/lab-results', labResultRoutes);
 *     router.use('/:id/medications', medicationRoutes);
 *     router.use('/:id/appointments', appointmentRoutes);
 *     router.use('/:id/notes', noteRoutes);
 * Inside controllers use req.patient (already verified) - never trust req.params.id on its own.
 */
const router = require('express').Router();
const { protect, restrictTo } = require('../middleware/auth');
const { auditPatientRecord } = require('../middleware/audit');
const { checkPatientAccess } = require('../middleware/checkPatientAccess');
const { validate } = require('../middleware/validate');
const patient = require('../controllers/patientController');
const v = require('../validators/patientValidators');
const rv = require('../validators/recordValidators');
const records = require('./recordRoutes');

router.use(protect, restrictTo('doctor'));
router.use('/:id', auditPatientRecord, checkPatientAccess);

router.get('/:id', validate(v.patientIdParams), patient.getPatientFile);

router.patch('/:id', validate(rv.updateClinical), patient.updateClinical);

router.use('/:id/lab-results', records.labResults);
router.use('/:id/medications', records.medications);
router.use('/:id/appointments', records.appointments);
router.use('/:id/notes', records.notes);
router.use('/:id/messages', records.messages);

module.exports = router;
