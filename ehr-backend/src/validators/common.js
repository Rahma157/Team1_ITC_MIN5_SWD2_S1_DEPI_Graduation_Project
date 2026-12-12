const { z } = require('zod');
const mongoose = require('mongoose');

exports.objectId = (label = 'id') =>
  z.string().refine((v) => mongoose.isValidObjectId(v), { message: `Invalid ${label}` });

exports.idParams = z.object({ id: exports.objectId('id') });

// ?page=1&limit=10&sort=-date   (sort is whitelisted later inside paginate())
exports.listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  sort: z.string().max(100).optional(),
});

const password = z
  .string({ required_error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters')
  .regex(/[A-Za-z]/, 'Password must contain at least one letter')
  .regex(/[0-9]/, 'Password must contain at least one number');
exports.password = password;

exports.email = z
  .string({ required_error: 'Email is required' })
  .trim()
  .toLowerCase()
  .email('Please provide a valid email');

exports.name = z
  .string({ required_error: 'Name is required' })
  .trim()
  .min(2, 'Name must be at least 2 characters')
  .max(100);
