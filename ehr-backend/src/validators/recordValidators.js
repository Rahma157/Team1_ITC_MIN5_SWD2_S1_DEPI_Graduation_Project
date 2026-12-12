const { z } = require('zod');
const { objectId, listQuery } = require('./common');

const patientId = z.object({ id: objectId('patient id') });
const nested = (key) => z.object({ id: objectId('patient id'), [key]: objectId(key) });
const bool = z.enum(['true', 'false']);
const dateRange = { from: z.coerce.date().optional(), to: z.coerce.date().optional() };
const atLeastOne = (b) => Object.keys(b).length > 0;
const NONE = { message: 'Provide at least one field to update' };

const labBody = z.object({
  testName: z.string({ required_error: 'Test name is required' }).trim().min(1, 'Test name is required').max(120),
  value: z.coerce.number({ invalid_type_error: 'Value must be a number', required_error: 'Value is required' }),
  unit: z.string().trim().max(30).optional(),
  referenceMin: z.coerce.number({ invalid_type_error: 'referenceMin must be a number', required_error: 'referenceMin is required' }),
  referenceMax: z.coerce.number({ invalid_type_error: 'referenceMax must be a number', required_error: 'referenceMax is required' }),
  date: z.coerce.date().optional(),
});
const refine = (b) => b.referenceMin <= b.referenceMax;
const refineMsg = { message: 'referenceMin cannot be greater than referenceMax', path: ['referenceMin'] };

exports.listLabResults = {
  params: patientId.partial(),
  query: listQuery.extend({ status: z.enum(['normal', 'high', 'low']).optional(), search: z.string().trim().max(100).optional(), patient: objectId('patient id').optional(), ...dateRange }),
};
exports.createLabResult = { params: patientId, body: labBody.refine(refine, refineMsg) };
exports.updateLabResult = { params: nested('labId'), body: labBody.partial().refine(atLeastOne, NONE) };
exports.labIdParams = { params: nested('labId') };

const medBody = z.object({
  name: z.string({ required_error: 'Medication name is required' }).trim().min(1, 'Medication name is required').max(120),
  dose: z.string({ required_error: 'Dose is required' }).trim().min(1, 'Dose is required').max(60),
  frequency: z.string({ required_error: 'Frequency is required' }).trim().min(1, 'Frequency is required').max(80),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().nullable().optional(),
  isActive: z.boolean().optional(),
});
exports.listMedications = {
  params: patientId.partial(),
  query: listQuery.extend({ isActive: bool.optional(), search: z.string().trim().max(100).optional(), patient: objectId('patient id').optional() }),
};
exports.createMedication = { params: patientId, body: medBody };
exports.updateMedication = { params: nested('medId'), body: medBody.partial().refine(atLeastOne, NONE) };
exports.medIdParams = { params: nested('medId') };

const apptStatus = z.enum(['scheduled', 'completed', 'cancelled']);
exports.listAppointments = {
  params: patientId.partial(),
  query: listQuery.extend({ status: apptStatus.optional(), patient: objectId('patient id').optional(), ...dateRange }),
};
exports.createAppointment = {
  params: patientId,
  body: z.object({ date: z.coerce.date({ required_error: 'Date is required', invalid_type_error: 'Invalid date' }), reason: z.string().trim().max(300).optional(), status: apptStatus.optional() }),
};
exports.updateAppointment = {
  params: nested('appointmentId'),
  body: z.object({ date: z.coerce.date({ invalid_type_error: 'Invalid date' }).optional(), reason: z.string().trim().max(300).optional(), status: apptStatus.optional() }).refine(atLeastOne, NONE),
};
exports.apptIdParams = { params: nested('appointmentId') };
exports.bookMine = {
  body: z.object({ doctor: objectId('doctor id'), date: z.coerce.date({ required_error: 'Date is required', invalid_type_error: 'Invalid date' }), reason: z.string().trim().max(300).optional() }),
};
exports.cancelMine = {
  params: z.object({ appointmentId: objectId('appointment id') }),
  body: z.object({ status: z.literal('cancelled', { errorMap: () => ({ message: 'Patients can only cancel an appointment' }) }) }),
};

const noteText = z.string({ required_error: 'Note text is required' }).trim().min(1, 'Note text is required').max(2000);
exports.listNotes = { params: patientId.partial(), query: listQuery.extend({ search: z.string().trim().max(100).optional(), patient: objectId('patient id').optional() }) };
exports.createNote = { params: patientId, body: z.object({ text: noteText }) };
exports.updateNote = { params: nested('noteId'), body: z.object({ text: noteText }) };
exports.noteIdParams = { params: nested('noteId') };

const strList = z.array(z.string().trim().min(1).max(80)).max(30);
exports.updateClinical = {
  params: patientId,
  body: z.object({ allergies: strList.optional(), chronicConditions: strList.optional(), medicalHistory: z.string().trim().max(2000).optional() }).refine(atLeastOne, NONE),
};
exports.updateMyProfile = {
  body: z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100).optional(),
    phone: z.string().trim().max(30).optional(),
    address: z.string().trim().max(200).optional(),
    dateOfBirth: z.coerce.date().max(new Date(), 'Date of birth cannot be in the future').optional(),
    gender: z.enum(['male', 'female']).optional(),
    bloodType: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).optional(),
    height: z.coerce.number().min(30).max(260).optional(),
    weight: z.coerce.number().min(2).max(500).optional(),
  }).refine(atLeastOne, NONE),
};

const msgText = z.string({ required_error: 'Message is required' }).trim().min(1, 'Message is required').max(2000);
exports.listMessages = { params: patientId.partial(), query: listQuery.extend({ doctor: objectId('doctor id').optional() }) };
exports.createMessage = { params: patientId, body: z.object({ text: msgText }) };
exports.sendMine = { body: z.object({ doctor: objectId('doctor id'), text: msgText }) };
exports.conversations = { query: z.object({}).passthrough() };
