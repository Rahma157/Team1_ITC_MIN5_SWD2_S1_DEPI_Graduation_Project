const router = require('express').Router();
const auth = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimiters');
const v = require('../validators/authValidators');

router.post('/register', authLimiter, validate(v.register), auth.register);
router.post('/login', authLimiter, validate(v.login), auth.login);

router.use(protect); // everything below needs a token
router.get('/me', auth.getMe);
router.patch('/me', validate(v.updateMe), auth.updateMe);
router.patch('/update-password', validate(v.updatePassword), auth.updatePassword);

module.exports = router;
