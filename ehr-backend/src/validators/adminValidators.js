const { z } = require('zod');
const { email, password, name, objectId, idParams, listQuery } = require('./common');

exports.listUsers = {
  query: listQuery.extend({
    role: z.enum(['patient', 'doctor', 'admin']).optional(),
    isActive: z.enum(['true', 'false']).optional(),
    search: z.string().trim().max(100).optional(),
  }),
};

exports.createUser = {
  body: z.object({
    name,
    email,
    password,
    role: z.enum(['doctor', 'admin'], { required_error: 'Role is required', invalid_type_error: 'Role must be doctor or admin' }),
  }),
};

exports.updateUser = {
  params: idParams,
  body: z
    .object({
      name: name.optional(),
      isActive: z.boolean().optional(),
      role: z.enum(['patient', 'doctor', 'admin']).optional(),
    })
    .refine((b) => Object.keys(b).length > 0, { message: 'Provide at least one field to update' }),
};

exports.setDoctors = {
  params: idParams,
  body: z.object({
    doctors: z.array(objectId('doctor id')).max(50, 'Too many doctors'),
  }),
};

exports.listAuditLogs = {
  query: listQuery.extend({
    user: objectId('user id').optional(),
    patient: objectId('patient id').optional(),
    action: z.enum(['READ', 'CREATE', 'UPDATE', 'DELETE']).optional(),
    resource: z.string().max(50).optional(),
    from: z.coerce.date().optional(),
    to: z.coerce.date().optional(),
  }),
};

exports.listPatients = { query: listQuery.extend({ search: z.string().trim().max(100).optional() }) };
exports.listAppointments = { query: listQuery.extend({ status: z.enum(['scheduled', 'completed', 'cancelled']).optional() }) };
