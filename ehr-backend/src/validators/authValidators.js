const { z } = require('zod');
const { email, password, name } = require('./common');

exports.register = {
  body: z.object({
    name,
    email,
    password,
    // optional basic medical profile (role is NEVER read from the body)
    dateOfBirth: z.coerce.date().max(new Date(), 'Date of birth cannot be in the future').optional(),
    gender: z.enum(['male', 'female']).optional(),
    bloodType: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).optional(),
  }),
};

exports.login = {
  body: z.object({
    email,
    password: z.string({ required_error: 'Password is required' }).min(1, 'Password is required'),
  }),
};

exports.updatePassword = {
  body: z.object({
    currentPassword: z.string({ required_error: 'Current password is required' }).min(1),
    newPassword: password,
  }),
};

exports.updateMe = {
  body: z.object({ name: name.optional(), phone: z.string().trim().max(30).optional(), specialty: z.string().trim().max(80).optional() })
    .refine((b) => Object.keys(b).length > 0, { message: 'Provide at least one field to update' }),
};
