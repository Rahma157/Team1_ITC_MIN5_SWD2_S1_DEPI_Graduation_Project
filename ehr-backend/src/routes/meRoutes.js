/**
 * /api/v1/me/*   - PATIENT only, own data only.
 *
 * Person 2: add your routes at the bottom, e.g.
 *     router.get('/lab-results', validate(...), labResultController.listMine);
 * You do NOT need to add auth / audit / ownership - the three lines below already run for every route here.
 * Inside a controller use  req.patient._id  (set by checkPatientAccess from the token).
 */
const router = require('express').Router();
const { protect, restrictTo } = require('../middleware/auth');
const { auditPatientRecord } = require('../middleware/audit');
const { checkPatientAccess } = require('../middleware/checkPatientAccess');
const { validate } = require('../middleware/validate');
const patient = require('../controllers/patientController');
const lab = require('../controllers/labResultController');
const med = require('../controllers/medicationController');
const appt = require('../controllers/appointmentController');
const note = require('../controllers/noteController');
const msg = require('../controllers/messageController');
const v = require('../validators/recordValidators');

router.use(protect, restrictTo('patient'), auditPatientRecord, checkPatientAccess);

router.get('/profile', patient.getMyProfile);
router.patch('/profile', validate(v.updateMyProfile), patient.updateMyProfile); // additive
router.get('/doctors', patient.listDoctorDirectory); // additive: all active doctors (browse by specialty and book)

// The patient READS his own medical records - never writes them (the doctor does).
router.get('/lab-results', validate(v.listLabResults), lab.list);
router.get('/medications', validate(v.listMedications), med.list);
router.get('/notes', validate(v.listNotes), note.list); // additive, read-only
router.get('/appointments', validate(v.listAppointments), appt.list);
router.post('/appointments', validate(v.bookMine), appt.bookMine); // additive
router.patch('/appointments/:appointmentId', validate(v.cancelMine), appt.cancelMine); // additive: cancel only

// messages with MY doctors (additive)
router.get('/conversations', msg.conversationsMine);
router.get('/messages', validate(v.listMessages), msg.thread);
router.post('/messages', validate(v.sendMine), msg.send);

module.exports = router;
