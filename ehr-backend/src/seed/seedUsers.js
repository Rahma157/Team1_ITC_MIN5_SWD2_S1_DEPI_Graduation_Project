/**
 * Base demo accounts (Person 2 extends this file / calls seedUsers() from the full seed script
 * to add lab results, medications, appointments, notes).
 *
 *   npm run seed:users        -> WIPES users / patients / audit logs and recreates the demo data
 *
 * Demo data only - no real patients.
 */
const env = require('../config/env');
const connectDB = require('../config/db');
const mongoose = require('mongoose');
const User = require('../models/User');
const Patient = require('../models/Patient');
const AuditLog = require('../models/AuditLog');

const DEMO_PASSWORD = 'Demo@1234';

async function seedUsers() {
  await Promise.all([User.deleteMany({}), Patient.deleteMany({}), AuditLog.deleteMany({})]);

  const admin = await User.create({ name: 'Admin Demo', email: 'admin@ehr.demo', password: DEMO_PASSWORD, role: 'admin' });
  const doctor = await User.create({ name: 'Dr. Ahmed Hassan', email: 'doctor@ehr.demo', password: DEMO_PASSWORD, role: 'doctor' });
  const doctor2 = await User.create({ name: 'Dr. Mona Ali', email: 'doctor2@ehr.demo', password: DEMO_PASSWORD, role: 'doctor' });
  const u1 = await User.create({ name: 'Sara Mohamed', email: 'patient@ehr.demo', password: DEMO_PASSWORD, role: 'patient' });
  const u2 = await User.create({ name: 'Omar Khaled', email: 'patient2@ehr.demo', password: DEMO_PASSWORD, role: 'patient' });

  // patient 1 belongs to doctor 1 | patient 2 belongs to doctor 2  (lets you demo "doctor can't see another doctor's patient")
  const patient1 = await Patient.create({ user: u1._id, dateOfBirth: new Date('1994-05-12'), gender: 'female', bloodType: 'O+', doctors: [doctor._id] });
  const patient2 = await Patient.create({ user: u2._id, dateOfBirth: new Date('1988-11-03'), gender: 'male', bloodType: 'A-', doctors: [doctor2._id] });

  return { admin, doctor, doctor2, patientUsers: [u1, u2], patients: [patient1, patient2] };
}

module.exports = seedUsers;

if (require.main === module) {
  (async () => {
    await connectDB();
    const r = await seedUsers();
    console.log('Seeded demo users (password for all: %s)', DEMO_PASSWORD);
    console.table([r.admin, r.doctor, r.doctor2, ...r.patientUsers].map((u) => ({ role: u.role, email: u.email })));
    console.log('patient ids:', r.patients.map((p) => String(p._id)).join(', '));
    await mongoose.disconnect();
    if (env.isProd) console.warn('WARNING: you seeded a PRODUCTION database with demo data.');
  })().catch((e) => { console.error(e); process.exit(1); });
}
