/** /api/v1/admin/*  - ADMIN only. Admins manage users and read the Audit Log; they never see medical content. */
const router = require('express').Router();
const { protect, restrictTo } = require('../middleware/auth');
const { audit } = require('../middleware/audit');
const { validate } = require('../middleware/validate');
const admin = require('../controllers/adminController');
const v = require('../validators/adminValidators');

router.use(protect, restrictTo('admin'));

router.get('/users', validate(v.listUsers), admin.listUsers);
router.post('/users', audit('User'), validate(v.createUser), admin.createUser);
router.patch('/users/:id', audit('User', { idParam: 'id' }), validate(v.updateUser), admin.updateUser);

router.patch('/patients/:id/doctors', audit('Patient', { patientParam: 'id' }), validate(v.setDoctors), admin.setPatientDoctors);

router.get('/stats', admin.stats);
router.get('/patients', validate(v.listPatients), admin.listPatients);
router.get('/appointments', validate(v.listAppointments), admin.listAppointments);

router.get('/audit-logs', validate(v.listAuditLogs), admin.listAuditLogs);

module.exports = router;
