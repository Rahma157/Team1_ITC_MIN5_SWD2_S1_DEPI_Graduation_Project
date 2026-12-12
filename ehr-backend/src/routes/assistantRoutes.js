const router = require('express').Router();
const { z } = require('zod');
const { protect, restrictTo } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { assistantLimiter } = require('../middleware/rateLimiters');
const assistant = require('../controllers/assistantController');

const chatSchema = {
  body: z.object({
    messages: z
      .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().trim().min(1).max(2000) }))
      .min(1, 'At least one message is required')
      .max(20)
      .refine((m) => !m.length || m[m.length - 1].role === 'user', { message: 'The last message must come from the user' }),
  }),
};

router.use(protect, restrictTo('patient', 'doctor'));
router.post('/chat', assistantLimiter, validate(chatSchema), assistant.chat);
module.exports = router;
