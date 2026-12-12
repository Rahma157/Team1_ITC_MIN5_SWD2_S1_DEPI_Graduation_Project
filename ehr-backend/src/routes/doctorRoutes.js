/** /api/v1/doctor/*  - DOCTOR only. (A doctor's own patient list; patient data lives under /patients/:id) */
const router = require('express').Router();
const { protect, restrictTo } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { audit } = require('../middleware/audit');
const patient = require('../controllers/patientController');
const lab = require('../controllers/labResultController');
const med = require('../controllers/medicationController');
const appt = require('../controllers/appointmentController');
const note = require('../controllers/noteController');
const msg = require('../controllers/messageController');
const rv = require('../validators/recordValidators');
const v = require('../validators/patientValidators');

router.use(protect, restrictTo('doctor'));
router.get('/patients', validate(v.listMyPatients), patient.listMyPatients);

// Additive: one list across ALL of this doctor's patients (the query is limited to patients.doctors containing me).
router.get('/lab-results', audit('LabResult'), validate(rv.listLabResults), lab.list);
router.get('/medications', audit('Medication'), validate(rv.listMedications), med.list);
router.get('/appointments', audit('Appointment'), validate(rv.listAppointments), appt.list);
router.get('/notes', audit('Note'), validate(rv.listNotes), note.list);

router.get('/conversations', audit('Message'), msg.conversationsDoctor);

module.exports = router;
