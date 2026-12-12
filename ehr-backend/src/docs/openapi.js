/** OpenAPI 3 spec served by Swagger UI at /api-docs (JSON at /api-docs.json). Built from a compact route table with jSend examples. */
const ID = '6740a0aa11bb22cc33dd44ee';
const E = {
  400: ['Validation error', 'Value is required'],
  401: ['Not logged in', 'You are not logged in. Please log in to get access'],
  403: ['Logged in but not allowed', 'You do not have access to this patient'],
  404: ['Not found', 'Not found'],
};
const ex = {
  user: { id: '6740a0aa11bb22cc33dd4411', name: 'Sara Mohamed', email: 'patient@ehr.demo', role: 'patient', isActive: true, createdAt: '2026-11-01T10:00:00.000Z' },
  patient: { id: ID, user: '6740a0aa11bb22cc33dd4411', name: 'Sara Mohamed', email: 'patient@ehr.demo', dateOfBirth: '1994-05-12T00:00:00.000Z', gender: 'female', bloodType: 'O+', doctors: ['6740a0aa11bb22cc33dd4400'] },
  labResult: { id: '6740a1f2c3d4e5f607182930', patient: ID, testName: 'Hemoglobin', value: 9.8, unit: 'g/dL', referenceMin: 12, referenceMax: 16, status: 'low', date: '2026-11-20T09:30:00.000Z', orderedBy: '6740a0aa11bb22cc33dd4400' },
  medication: { id: '6740a1f2c3d4e5f607182931', patient: ID, doctor: '6740a0aa11bb22cc33dd4400', name: 'Ferrous sulfate', dose: '325 mg', frequency: 'Twice daily', startDate: '2026-12-01T00:00:00.000Z', isActive: true },
  appointment: { id: '6740a1f2c3d4e5f607182932', patient: ID, doctor: '6740a0aa11bb22cc33dd4400', date: '2026-12-20T10:00:00.000Z', reason: 'Follow-up', status: 'scheduled' },
  note: { id: '6740a1f2c3d4e5f607182933', patient: ID, doctor: '6740a0aa11bb22cc33dd4400', text: 'Recheck CBC in 2 weeks.', createdAt: '2026-12-01T09:00:00.000Z' },
  message: { id: '6740a1f2c3d4e5f607182950', patient: ID, doctor: '6740a0aa11bb22cc33dd4400', sender: 'patient', text: 'Hello doctor', createdAt: '2026-12-01T09:00:00.000Z', doctorInfo: { id: '6740a0aa11bb22cc33dd4400', name: 'Dr. Ahmed Hassan' } },
  conversations: [{ doctor: { id: '6740a0aa11bb22cc33dd4400', name: 'Dr. Ahmed Hassan', specialty: 'Cardiology' }, lastMessage: { sender: 'doctor', text: 'See you soon', createdAt: '2026-12-01T09:00:00.000Z' }, unread: 1 }],
  auditLog: { id: '6740a1f2c3d4e5f607182940', user: '6740a0aa11bb22cc33dd4400', action: 'READ', resource: 'LabResult', patient: ID, ip: '156.214.10.1', statusCode: 200, createdAt: '2026-12-01T09:00:00.000Z', userInfo: { name: 'Dr. Ahmed Hassan', email: 'doctor@ehr.demo', role: 'doctor' }, patientInfo: { name: 'Sara Mohamed' } },
};
const idp = (name) => ({ name, in: 'path', required: true, schema: { type: 'string', example: ID } });
const qp = (name, schema = { type: 'string' }) => ({ name, in: 'query', schema });
const PAGE = [qp('page', { type: 'integer' }), qp('limit', { type: 'integer' }), qp('sort')];

// [method, path, tag, summary, {auth, params, query, body, ok: [status, kind, key]}]
const R = (method, path, tag, summary, o = {}) => ({ method, path, tag, summary, ...o });
const routes = [
  R('post', '/auth/register', 'Auth', 'Register a PATIENT (role is always patient, set by the server)', { open: true, body: { name: 'Sara Mohamed', email: 'sara@ehr.demo', password: 'Passw0rd1', dateOfBirth: '1994-05-12', gender: 'female', bloodType: 'O+' }, ok: [201, 'one', 'token+user'] }),
  R('post', '/auth/login', 'Auth', 'Login - returns a JWT (generic error message)', { open: true, body: { email: 'patient@ehr.demo', password: 'Demo@1234' }, ok: [200, 'one', 'token+user'], errs: [401] }),
  R('get', '/auth/me', 'Auth', 'Current user', { ok: [200, 'one', 'user'] }),
  R('patch', '/auth/me', 'Auth', 'Update my name / phone (specialty for doctors) - additive', { body: { phone: '01000000000' }, ok: [200, 'one', 'user'] }),
  R('patch', '/auth/update-password', 'Auth', 'Change password (old tokens die, fresh token returned)', { body: { currentPassword: 'Demo@1234', newPassword: 'NewPassw0rd1' }, ok: [200, 'one', 'token+user'] }),

  R('get', '/me/profile', 'Patient (me)', 'My profile (patient id comes from the token)', { ok: [200, 'one', 'patient'], errs: [403] }),
  R('patch', '/me/profile', 'Patient (me)', 'Edit my own demographics - additive', { body: { phone: '01000000000', height: 170, weight: 65 }, ok: [200, 'one', 'patient'] }),
  R('get', '/me/lab-results', 'Patient (me)', 'My lab results - `status` is computed by the backend (colour by it)', { query: [qp('status', { type: 'string', enum: ['normal', 'high', 'low'] }), qp('search'), qp('from'), qp('to')], ok: [200, 'list', 'labResult'] }),
  R('get', '/me/medications', 'Patient (me)', 'My medications', { query: [qp('isActive')], ok: [200, 'list', 'medication'] }),
  R('get', '/me/appointments', 'Patient (me)', 'My appointments', { query: [qp('status')], ok: [200, 'list', 'appointment'] }),
  R('post', '/me/appointments', 'Patient (me)', 'Request an appointment with ONE OF MY doctors (future date) - additive', { body: { doctor: '6740a0aa11bb22cc33dd4400', date: '2026-12-25T10:00:00.000Z', reason: 'Check-up' }, ok: [201, 'one', 'appointment'], errs: [400, 403] }),
  R('patch', '/me/appointments/{appointmentId}', 'Patient (me)', 'Cancel my appointment (the only change a patient can make) - additive', { params: ['appointmentId'], body: { status: 'cancelled' }, ok: [200, 'one', 'appointment'], errs: [400, 404] }),
  R('get', '/me/notes', 'Patient (me)', "My doctors' notes (read only) - additive", { ok: [200, 'list', 'note'] }),

  R('get', '/me/conversations', 'Patient (me)', 'My conversations - one per linked doctor, with last message + unread count - additive', { ok: [200, 'one', 'conversations'] }),
  R('get', '/me/messages', 'Patient (me)', 'Thread with ONE of my doctors (opening it marks his messages as read) - additive', { query: [qp('doctor')], ok: [200, 'list', 'message'], errs: [400, 403] }),
  R('post', '/me/messages', 'Patient (me)', 'Send a message to one of MY doctors - additive', { body: { doctor: '6740a0aa11bb22cc33dd4400', text: 'Hello doctor' }, ok: [201, 'one', 'message'], errs: [400, 403] }),
  R('get', '/doctor/conversations', 'Doctor', 'My patients with last message + unread count - additive', { ok: [200, 'one', 'conversations'] }),
  R('get', '/patients/{id}/messages', 'Doctor', "Thread with this patient - additive", { params: ['id'], ok: [200, 'list', 'message'], errs: [403] }),
  R('post', '/patients/{id}/messages', 'Doctor', 'Send a message to this patient - additive', { params: ['id'], body: { text: 'Please come for a check-up' }, ok: [201, 'one', 'message'], errs: [403] }),

  R('get', '/doctor/patients', 'Doctor', 'My patients (search + pagination)', { query: [qp('search')], ok: [200, 'list', 'patient'], errs: [403] }),
  R('get', '/doctor/lab-results', 'Doctor', 'Lab results of ALL my patients - additive', { query: [qp('status'), qp('patient')], ok: [200, 'list', 'labResult'] }),
  R('get', '/doctor/medications', 'Doctor', 'Medications of all my patients - additive', { ok: [200, 'list', 'medication'] }),
  R('get', '/doctor/appointments', 'Doctor', 'My appointments across my patients - additive', { query: [qp('status')], ok: [200, 'list', 'appointment'] }),
  R('get', '/doctor/notes', 'Doctor', 'Notes of all my patients - additive', { ok: [200, 'list', 'note'] }),
  R('get', '/patients/{id}', 'Doctor', 'Patient file (403 unless the patient is mine)', { params: ['id'], ok: [200, 'one', 'patient'], errs: [403] }),
  R('patch', '/patients/{id}', 'Doctor', 'Update clinical summary - additive', { params: ['id'], body: { allergies: ['Penicillin'], chronicConditions: ['Mild anemia'], medicalHistory: 'Appendectomy 2015' }, ok: [200, 'one', 'patient'], errs: [403] }),
  R('get', '/patients/{id}/lab-results', 'Doctor', "Patient's lab results", { params: ['id'], query: [qp('status')], ok: [200, 'list', 'labResult'], errs: [403] }),
  R('post', '/patients/{id}/lab-results', 'Doctor', 'Add a lab result - `status` is calculated automatically (a client status is ignored)', { params: ['id'], body: { testName: 'Hemoglobin', value: 9.8, unit: 'g/dL', referenceMin: 12, referenceMax: 16, date: '2026-11-20T09:30:00.000Z' }, ok: [201, 'one', 'labResult'], errs: [400, 403] }),
  R('patch', '/patients/{id}/lab-results/{labId}', 'Doctor', 'Edit a lab result (status recomputed) - additive', { params: ['id', 'labId'], body: { value: 13 }, ok: [200, 'one', 'labResult'], errs: [404] }),
  R('delete', '/patients/{id}/lab-results/{labId}', 'Doctor', 'Delete a lab result - additive', { params: ['id', 'labId'], ok: [200, 'none'] }),
  R('get', '/patients/{id}/medications', 'Doctor', "Patient's medications", { params: ['id'], ok: [200, 'list', 'medication'], errs: [403] }),
  R('post', '/patients/{id}/medications', 'Doctor', 'Prescribe a medication', { params: ['id'], body: { name: 'Ferrous sulfate', dose: '325 mg', frequency: 'Twice daily', startDate: '2026-12-01' }, ok: [201, 'one', 'medication'], errs: [400, 403] }),
  R('patch', '/patients/{id}/medications/{medId}', 'Doctor', 'Edit or stop a medication ({ isActive:false })', { params: ['id', 'medId'], body: { isActive: false }, ok: [200, 'one', 'medication'], errs: [404] }),
  R('delete', '/patients/{id}/medications/{medId}', 'Doctor', 'Delete a medication - additive', { params: ['id', 'medId'], ok: [200, 'none'] }),
  R('get', '/patients/{id}/notes', 'Doctor', "Patient's notes", { params: ['id'], ok: [200, 'list', 'note'], errs: [403] }),
  R('post', '/patients/{id}/notes', 'Doctor', 'Add a note', { params: ['id'], body: { text: 'Patient reports fatigue. Recheck CBC in 2 weeks.' }, ok: [201, 'one', 'note'], errs: [403] }),
  R('patch', '/patients/{id}/notes/{noteId}', 'Doctor', 'Edit my own note - additive', { params: ['id', 'noteId'], body: { text: 'Updated' }, ok: [200, 'one', 'note'], errs: [403] }),
  R('delete', '/patients/{id}/notes/{noteId}', 'Doctor', 'Delete my own note - additive', { params: ['id', 'noteId'], ok: [200, 'none'] }),
  R('get', '/patients/{id}/appointments', 'Doctor', "Patient's appointments", { params: ['id'], ok: [200, 'list', 'appointment'], errs: [403] }),
  R('post', '/patients/{id}/appointments', 'Doctor', 'Book an appointment', { params: ['id'], body: { date: '2026-12-20T10:00:00.000Z', reason: 'Follow-up' }, ok: [201, 'one', 'appointment'], errs: [403] }),
  R('patch', '/patients/{id}/appointments/{appointmentId}', 'Doctor', 'Reschedule / complete / cancel', { params: ['id', 'appointmentId'], body: { status: 'cancelled' }, ok: [200, 'one', 'appointment'], errs: [404] }),
  R('delete', '/patients/{id}/appointments/{appointmentId}', 'Doctor', 'Delete an appointment - additive', { params: ['id', 'appointmentId'], ok: [200, 'none'] }),

  R('get', '/admin/users', 'Admin', 'All users (filter by role / isActive / search)', { query: [qp('role'), qp('isActive'), qp('search')], ok: [200, 'list', 'user'], errs: [403] }),
  R('post', '/admin/users', 'Admin', 'Create a doctor or an admin', { body: { name: 'Dr. Youssef Nabil', email: 'youssef@ehr.demo', password: 'Passw0rd1', role: 'doctor' }, ok: [201, 'one', 'user'], errs: [400] }),
  R('patch', '/admin/users/{id}', 'Admin', 'Activate / disable an account, change role / name', { params: ['id'], body: { isActive: false }, ok: [200, 'one', 'user'], errs: [404] }),
  R('get', '/admin/patients', 'Admin', 'Patients and linked doctors, no medical data - additive', { query: [qp('search')], ok: [200, 'list', 'patient'] }),
  R('patch', '/admin/patients/{id}/doctors', 'Admin', 'Link doctors to a patient (replaces the list) - this is what gives a doctor access', { params: ['id'], body: { doctors: ['6740a0aa11bb22cc33dd4400'] }, ok: [200, 'one', 'patient'], errs: [400, 404] }),
  R('get', '/admin/appointments', 'Admin', 'Appointment schedule WITHOUT the medical reason - additive', { query: [qp('status')], ok: [200, 'list', 'appointment'] }),
  R('get', '/admin/stats', 'Admin', 'Dashboard counts (no medical content) - additive', { ok: [200, 'one', 'stats'] }),
  R('get', '/admin/audit-logs', 'Admin', 'Audit log - who opened what, when (denied attempts included)', { query: [qp('user'), qp('patient'), qp('action'), qp('resource'), qp('from'), qp('to')], ok: [200, 'list', 'auditLog'], errs: [403] }),

  R('post', '/assistant/chat', 'Assistant', 'AI health assistant (patient / doctor). The server calls the model - the key never reaches the browser. 503 if not configured', { body: { messages: [{ role: 'user', content: 'How much water should I drink daily?' }] }, ok: [200, 'one', 'assistant'], errs: [400] }),

  R('get', '/fhir/Patient/{id}', 'FHIR', 'FHIR R4 Patient (patient: own | doctor: his patients)', { params: ['id'], ok: [200, 'fhir', { resourceType: 'Patient', id: ID, name: [{ text: 'Sara Mohamed' }], gender: 'female', birthDate: '1994-05-12' }], errs: [403] }),
  R('get', '/fhir/Observation', 'FHIR', 'Lab results as an Observation Bundle', { query: [qp('patient')], ok: [200, 'fhir', { resourceType: 'Bundle', type: 'searchset', total: 1, entry: [{ resource: { resourceType: 'Observation', status: 'final', code: { text: 'Hemoglobin' }, valueQuantity: { value: 9.8, unit: 'g/dL' }, interpretation: [{ coding: [{ code: 'L', display: 'Low' }] }] } }] }], errs: [403] }),
  R('get', '/fhir/MedicationRequest', 'FHIR', 'Medications as a MedicationRequest Bundle', { query: [qp('patient')], ok: [200, 'fhir', { resourceType: 'Bundle', type: 'searchset', total: 1, entry: [{ resource: { resourceType: 'MedicationRequest', status: 'active', intent: 'order', medicationCodeableConcept: { text: 'Ferrous sulfate' } } }] }], errs: [403] }),
];

ex.assistant = { reply: 'About 2 liters a day for most adults...' };
const stats = { users: 5, doctors: 2, patients: 2, admins: 1, appointments: { total: 5, scheduled: 3, completed: 1, cancelled: 1, today: 0 } };
function okResponse([status, kind, key]) {
  const wrap = (example, media = 'application/json') => ({ description: 'Success', content: { [media]: { example } } });
  if (kind === 'none') return wrap({ status: 'success', data: null });
  if (kind === 'fhir') return wrap(key, 'application/fhir+json');
  if (kind === 'list') return wrap({ status: 'success', results: 1, pagination: { page: 1, limit: 10, total: 1, totalPages: 1 }, data: { [key + 's']: [ex[key]] } });
  if (key === 'token+user') return wrap({ status: 'success', data: { token: '<jwt>', user: ex.user } });
  if (key === 'conversations') return wrap({ status: 'success', data: { conversations: ex.conversations } });
  if (key === 'stats') return wrap({ status: 'success', data: { stats } });
  return wrap({ status: 'success', data: { [key]: ex[key] } });
}

const paths = {};
for (const r of routes) {
  const [okStatus] = r.ok;
  const parameters = [
    ...(r.params || []).map(idp),
    ...(r.query || []),
    ...(r.ok[1] === 'list' ? PAGE : []),
  ];
  const responses = { [okStatus]: okResponse(r.ok) };
  const errs = new Set([...(r.errs || []), ...(r.open ? [400] : [401])]);
  for (const c of errs) {
    const [description, message] = E[c];
    responses[c] = { description, content: { 'application/json': { example: { status: 'fail', data: { message } } } } };
  }
  (paths[r.path] ||= {})[r.method] = {
    tags: [r.tag], summary: r.summary, ...(r.open ? {} : { security: [{ bearerAuth: [] }] }),
    ...(parameters.length ? { parameters } : {}),
    ...(r.body ? { requestBody: { required: true, content: { 'application/json': { example: r.body } } } } : {}),
    responses,
  };
}

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'EHR Patient Portal API', version: '1.0.0',
    description: 'Electronic health records portal.\n\n**jSend:** `{status:"success",data}` | `{status:"fail",data:{message}}` (400/401/403/404) | `{status:"error",message}` (500).\n\n**Roles:** patient = own data only | doctor = only patients whose `doctors` list contains him | admin = users + audit log, never medical content.\n\n**Try it:** `POST /auth/login` with a demo account (password `Demo@1234`), press Authorize and paste the token.\n\nEndpoints marked "additive" extend the original contract without changing any existing field.',
  },
  servers: [{ url: '/api/v1' }],
  tags: ['Auth', 'Patient (me)', 'Doctor', 'Admin', 'Assistant', 'FHIR'].map((name) => ({ name })),
  components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
  paths,
};
