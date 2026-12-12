const router = require('express').Router();

router.use('/auth', require('./authRoutes'));
router.use('/admin', require('./adminRoutes'));
router.use('/me', require('./meRoutes'));
router.use('/doctor', require('./doctorRoutes'));
router.use('/patients', require('./patientRoutes'));

router.use('/assistant', require('./assistantRoutes'));
router.use('/fhir', require('./fhirRoutes'));

module.exports = router;
