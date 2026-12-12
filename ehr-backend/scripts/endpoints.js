// Single source of truth for the Postman collection (+ examples capture).
// role: which token variable the request uses.  impl: who implements it.
module.exports = [
  // ---------- Auth ----------
  { folder: 'Auth', name: 'Register (patient)', method: 'POST', path: '/auth/register', role: null,
    body: { name: 'Sara Mohamed', email: 'sara.new@ehr.demo', password: 'Passw0rd1', dateOfBirth: '1994-05-12', gender: 'female', bloodType: 'O+' } },
  { folder: 'Auth', name: 'Login (patient)', method: 'POST', path: '/auth/login', role: null, saveToken: 'tokenPatient',
    body: { email: 'patient@ehr.demo', password: 'Demo@1234' } },
  { folder: 'Auth', name: 'Login (doctor)', method: 'POST', path: '/auth/login', role: null, saveToken: 'tokenDoctor',
    body: { email: 'doctor@ehr.demo', password: 'Demo@1234' } },
  { folder: 'Auth', name: 'Login (admin)', method: 'POST', path: '/auth/login', role: null, saveToken: 'tokenAdmin',
    body: { email: 'admin@ehr.demo', password: 'Demo@1234' } },
  { folder: 'Auth', name: 'Login - wrong password (401)', method: 'POST', path: '/auth/login', role: null,
    body: { email: 'patient@ehr.demo', password: 'WrongPass1' } },
  { folder: 'Auth', name: 'Me', method: 'GET', path: '/auth/me', role: 'tokenPatient' },
  { folder: 'Auth', name: 'Update password', method: 'PATCH', path: '/auth/update-password', role: 'tokenPatient', skipCapture: true,
    body: { currentPassword: 'Demo@1234', newPassword: 'NewPassw0rd1' } },

  // ---------- Patient (own data) ----------
  { folder: 'Patient (me)', name: 'My profile', method: 'GET', path: '/me/profile', role: 'tokenPatient' },
  { folder: 'Patient (me)', name: 'My lab results', method: 'GET', path: '/me/lab-results?page=1&limit=10&sort=-date', role: 'tokenPatient' },
  { folder: 'Patient (me)', name: 'My medications', method: 'GET', path: '/me/medications', role: 'tokenPatient' },
  { folder: 'Patient (me)', name: 'My appointments', method: 'GET', path: '/me/appointments', role: 'tokenPatient' },

  { folder: 'Patient (me)', name: 'Request appointment (my doctor)', method: 'POST', path: '/me/appointments', role: 'tokenPatient', skipCapture: true,
    body: { doctor: '{{doctorId}}', date: '2027-01-20T10:00:00.000Z', reason: 'Check-up' } },
  { folder: 'Patient (me)', name: 'Edit my profile', method: 'PATCH', path: '/me/profile', role: 'tokenPatient', body: { phone: '01000000000', height: 165, weight: 62 } },
  { folder: 'Patient (me)', name: 'My notes', method: 'GET', path: '/me/notes', role: 'tokenPatient' },

  // ---------- Doctor ----------
  { folder: 'Doctor', name: 'My patients', method: 'GET', path: '/doctor/patients?page=1&limit=10', role: 'tokenDoctor' },
  { folder: 'Doctor', name: 'My patients - search', method: 'GET', path: '/doctor/patients?search=sara', role: 'tokenDoctor' },
  { folder: 'Doctor', name: 'Patient file', method: 'GET', path: '/patients/{{patientId}}', role: 'tokenDoctor' },
  { folder: 'Doctor', name: 'Patient file - not my patient (403)', method: 'GET', path: '/patients/{{otherPatientId}}', role: 'tokenDoctor' },
  { folder: 'Doctor', name: 'Patient lab results', method: 'GET', path: '/patients/{{patientId}}/lab-results', role: 'tokenDoctor' },
  { folder: 'Doctor', name: 'Add lab result', method: 'POST', path: '/patients/{{patientId}}/lab-results', role: 'tokenDoctor',
    body: { testName: 'Hemoglobin', value: 9.8, unit: 'g/dL', referenceMin: 12, referenceMax: 16, date: '2026-11-20T09:30:00.000Z' } },
  { folder: 'Doctor', name: 'Patient medications', method: 'GET', path: '/patients/{{patientId}}/medications', role: 'tokenDoctor' },
  { folder: 'Doctor', name: 'Prescribe medication', method: 'POST', path: '/patients/{{patientId}}/medications', role: 'tokenDoctor', saveVar: { medicationId: 'data.medication.id' },
    body: { name: 'Ferrous sulfate', dose: '325 mg', frequency: 'twice daily', startDate: '2026-12-01' } },
  { folder: 'Doctor', name: 'Update / stop medication', method: 'PATCH', path: '/patients/{{patientId}}/medications/{{medicationId}}', role: 'tokenDoctor',
    body: { isActive: false } },
  { folder: 'Doctor', name: 'Patient notes', method: 'GET', path: '/patients/{{patientId}}/notes', role: 'tokenDoctor' },
  { folder: 'Doctor', name: 'Add note', method: 'POST', path: '/patients/{{patientId}}/notes', role: 'tokenDoctor',
    body: { text: 'Patient reports fatigue. Recheck CBC in 2 weeks.' } },
  { folder: 'Doctor', name: 'Book appointment', method: 'POST', path: '/patients/{{patientId}}/appointments', role: 'tokenDoctor', saveVar: { appointmentId: 'data.appointment.id' },
    body: { date: '2026-12-20T10:00:00.000Z', reason: 'Follow-up' } },
  { folder: 'Doctor', name: 'Update / cancel appointment', method: 'PATCH', path: '/patients/{{patientId}}/appointments/{{appointmentId}}', role: 'tokenDoctor',
    body: { status: 'cancelled' } },

  // ---------- Admin ----------
  { folder: 'Admin', name: 'List users', method: 'GET', path: '/admin/users?page=1&limit=10&role=doctor', role: 'tokenAdmin' },
  { folder: 'Admin', name: 'Create doctor', method: 'POST', path: '/admin/users', role: 'tokenAdmin', saveVar: { userId: 'data.user.id' },
    body: { name: 'Dr. Youssef Nabil', email: 'youssef@ehr.demo', password: 'Passw0rd1', role: 'doctor' } },
  { folder: 'Admin', name: 'Disable user', method: 'PATCH', path: '/admin/users/{{userId}}', role: 'tokenAdmin', body: { isActive: false } },
  { folder: 'Admin', name: 'Set patient doctors', method: 'PATCH', path: '/admin/patients/{{patientId}}/doctors', role: 'tokenAdmin',
    body: { doctors: ['{{doctorId}}'] } },
  { folder: 'Admin', name: 'Audit logs', method: 'GET', path: '/admin/audit-logs?page=1&limit=10', role: 'tokenAdmin' },
  { folder: 'Admin', name: 'Audit logs - filtered', method: 'GET', path: '/admin/audit-logs?patient={{patientId}}&action=READ&from=2026-01-01', role: 'tokenAdmin' },

  { folder: 'Admin', name: 'Stats', method: 'GET', path: '/admin/stats', role: 'tokenAdmin' },
  { folder: 'Admin', name: 'Patients (no medical data)', method: 'GET', path: '/admin/patients', role: 'tokenAdmin' },
  { folder: 'Admin', name: 'Appointments (no reason)', method: 'GET', path: '/admin/appointments', role: 'tokenAdmin' },
  { folder: 'Doctor', name: 'All my lab results', method: 'GET', path: '/doctor/lab-results', role: 'tokenDoctor' },

  // ---------- FHIR ----------
  { folder: 'FHIR', name: 'Patient', method: 'GET', path: '/fhir/Patient/{{patientId}}', role: 'tokenDoctor' },
  { folder: 'FHIR', name: 'Observation', method: 'GET', path: '/fhir/Observation?patient={{patientId}}', role: 'tokenDoctor' },
  { folder: 'FHIR', name: 'MedicationRequest', method: 'GET', path: '/fhir/MedicationRequest?patient={{patientId}}', role: 'tokenDoctor' },
];
