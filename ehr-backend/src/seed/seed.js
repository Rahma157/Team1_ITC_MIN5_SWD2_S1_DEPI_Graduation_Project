/** FULL demo seed:  npm run seed  - wipes everything and recreates fake demo data (normal AND abnormal lab results). */
const env = require('../config/env');
const connectDB = require('../config/db');
const mongoose = require('mongoose');
const seedUsers = require('./seedUsers');
const seedBulk = require('./seedBulk');
const LabResult = require('../models/LabResult');
const Medication = require('../models/Medication');
const Appointment = require('../models/Appointment');
const Note = require('../models/Note');
const Message = require('../models/Message');
const User = require('../models/User');
const Patient = require('../models/Patient');

const daysAgo = (n) => new Date(Date.now() - n * 86400000);
const daysAhead = (n, hour = 10) => { const d = new Date(Date.now() + n * 86400000); d.setHours(hour, 0, 0, 0); return d; };

async function seed() {
  await Promise.all([LabResult.deleteMany({}), Medication.deleteMany({}), Appointment.deleteMany({}), Note.deleteMany({}), Message.deleteMany({})]);
  const base = await seedUsers();
  const { doctor, doctor2, patients } = base;
  const [p1, p2] = patients;

  await User.updateOne({ _id: doctor._id }, { specialty: 'Cardiology', phone: '01012345678' });
  await User.updateOne({ _id: doctor2._id }, { specialty: 'Internal Medicine', phone: '01023456789' });
  await Patient.updateOne({ _id: p1._id }, { phone: '01099988877', address: 'Cairo, Egypt', height: 165, weight: 62, allergies: ['Penicillin'], chronicConditions: ['Mild anemia'], medicalHistory: 'Appendectomy in 2015.' });
  await Patient.updateOne({ _id: p2._id }, { phone: '01188877766', address: 'Giza, Egypt', height: 178, weight: 84, chronicConditions: ['Type 2 diabetes'], medicalHistory: 'Family history of diabetes.' });

  const lab = (p, d, testName, value, unit, min, max, ago) => LabResult.create({ patient: p._id, orderedBy: d._id, testName, value, unit, referenceMin: min, referenceMax: max, date: daysAgo(ago) });
  await lab(p1, doctor, 'Hemoglobin', 9.8, 'g/dL', 12, 16, 5); // low
  await lab(p1, doctor, 'Fasting Glucose', 92, 'mg/dL', 70, 100, 8); // normal
  await lab(p1, doctor, 'Total Cholesterol', 238, 'mg/dL', 125, 200, 12); // high
  await lab(p1, doctor, 'Vitamin D', 18, 'ng/mL', 30, 100, 20); // low
  await lab(p1, doctor, 'Creatinine', 0.8, 'mg/dL', 0.6, 1.2, 25); // normal
  await lab(p2, doctor2, 'HbA1c', 7.4, '%', 4, 5.6, 4); // high
  await lab(p2, doctor2, 'Fasting Glucose', 145, 'mg/dL', 70, 100, 4); // high
  await lab(p2, doctor2, 'Hemoglobin', 14.2, 'g/dL', 13, 17, 15); // normal

  const med = (p, d, name, dose, frequency, ago, extra = {}) => Medication.create({ patient: p._id, doctor: d._id, name, dose, frequency, startDate: daysAgo(ago), ...extra });
  await med(p1, doctor, 'Ferrous sulfate', '325 mg', 'Twice daily', 5);
  await med(p1, doctor, 'Vitamin D3', '1000 IU', 'Once daily', 20);
  await med(p1, doctor, 'Paracetamol', '500 mg', 'When needed', 40, { isActive: false, endDate: daysAgo(30) });
  await med(p2, doctor2, 'Metformin', '850 mg', 'Twice daily', 60);

  const appt = (p, d, date, reason, status = 'scheduled') => Appointment.create({ patient: p._id, doctor: d._id, date, reason, status });
  await appt(p1, doctor, daysAhead(2, 10), 'Follow-up: anemia');
  await appt(p1, doctor, daysAhead(9, 13), 'Review cholesterol result');
  await appt(p1, doctor, daysAgo(14), 'Routine check-up', 'completed');
  await appt(p1, doctor, daysAgo(30), 'Fatigue', 'cancelled');
  await appt(p2, doctor2, daysAhead(3, 11), 'Diabetes follow-up');

  const note = (p, d, text, ago) => Note.create({ patient: p._id, doctor: d._id, text, createdAt: daysAgo(ago) });
  await note(p1, doctor, 'Patient reports fatigue and dizziness. Hemoglobin is low - started iron, recheck CBC in 2 weeks.', 5);
  await note(p1, doctor, 'Cholesterol is high. Advised diet changes and exercise; recheck in 3 months.', 12);
  await note(p2, doctor2, 'HbA1c above target. Continue metformin, follow up in 3 months.', 4);
  const msg = (p, d, sender, text, mins, read = true) =>
    Message.create({ patient: p._id, doctor: d._id, sender, text, createdAt: new Date(Date.now() - mins * 60000), readAt: read ? new Date() : undefined });
  await msg(p1, doctor, 'patient', 'Hello doctor, I feel dizzy in the mornings. Is that related to my low hemoglobin?', 3000);
  await msg(p1, doctor, 'doctor', 'Hello Sara. It can be. Keep taking the iron tablets after meals and we will recheck your blood in two weeks.', 2900);
  await msg(p1, doctor, 'patient', 'Thank you! Should I come earlier if it gets worse?', 120);
  await msg(p1, doctor, 'doctor', 'Yes, contact me or book an earlier appointment if the dizziness gets worse.', 30, false);
  await msg(p2, doctor2, 'patient', 'Good morning doctor, my morning sugar was 150 today.', 600, false);
  base.totals = await seedBulk(base); // 30 doctors / 100 patients with their records
  return base;
}
module.exports = seed;

if (require.main === module) {
  (async () => {
    await connectDB();
    const r = await seed();
    console.log('Seeded demo data. Password for every account: Demo@1234');
    console.log(`Doctors: ${r.totals.doctors} (doctor@ehr.demo ... doctor${r.totals.doctors}@ehr.demo)  |  Patients: ${r.totals.patients} (patient@ehr.demo, patient2@ehr.demo, patient3@ehr.demo ... patient${r.totals.patients}@ehr.demo)`);
    console.table([r.admin, r.doctor, r.doctor2, ...r.patientUsers].map((u) => ({ role: u.role, email: u.email })));
    await mongoose.disconnect();
    if (env.isProd) console.warn('WARNING: you seeded a PRODUCTION database with demo data.');
  })().catch((e) => { console.error(e); process.exit(1); });
}
