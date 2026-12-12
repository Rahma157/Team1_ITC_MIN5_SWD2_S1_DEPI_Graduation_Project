/**
 * BULK demo data - called from seed.js (npm run seed) AFTER the base accounts exist.
 * Result: 30 doctors in 10 specialties (3 each) and 100 patients, every patient linked to 3 doctors,
 * each with lab results, medications, appointments, a note and (for some) a conversation.
 *
 *   doctors  : doctor@ehr.demo, doctor2@ehr.demo (original) + doctor3@ehr.demo ... doctor30@ehr.demo
 *   patients : patient@ehr.demo, patient2@ehr.demo (original) + patient3@ehr.demo ... patient100@ehr.demo
 *   password : Demo@1234 for everyone      (fake demo data only - no real people)
 *
 * Deterministic: the same data is generated every time (no Math.random).
 */
const bcrypt = require('bcryptjs');
const env = require('../config/env');
const User = require('../models/User');
const Patient = require('../models/Patient');
const LabResult = require('../models/LabResult');
const Medication = require('../models/Medication');
const Appointment = require('../models/Appointment');
const Note = require('../models/Note');
const Message = require('../models/Message');

const PASSWORD = 'Demo@1234';
const TOTAL_PATIENTS = 100;
const DAY = 86400000;
const daysAgo = (n) => new Date(Date.now() - n * DAY);
const at = (offsetDays, hour, minute = 0) => { const d = new Date(Date.now() + offsetDays * DAY); d.setHours(hour, minute, 0, 0); return d; };

// small deterministic random generator (mulberry32)
function rng(seed) {
  let a = seed >>> 0;
  return () => { a += 0x6d2b79f5; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const rand = rng(20260612);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const between = (min, max, digits = 0) => Number((min + rand() * (max - min)).toFixed(digits));

// ---- doctors: 10 specialties x 3 (the first doctor of Cardiology and Internal Medicine are the 2 original ones) ----
const SPECIALTIES = {
  Cardiology: ['Khaled Mansour', 'Hossam Wahba'],
  'Internal Medicine': ['Amr Salah', 'Dalia Fouad'],
  Dermatology: ['Nour El-Din', 'Salma Ragab', 'Tamer Zaki'],
  Pediatrics: ['Heba Samir', 'Yasser Moussa', 'Rania Fathy'],
  Orthopedics: ['Tarek Fawzy', 'Mahmoud Gaber', 'Ola Sherif'],
  'Gynecology & Obstetrics': ['Rania Adel', 'Noha Kamel', 'Sherine Abbas'],
  Neurology: ['Youssef Nabil', 'Walid Hegazy', 'Laila Anwar'],
  Endocrinology: ['Dina Mostafa', 'Hany Shaker', 'Mervat Ezzat'],
  Ophthalmology: ['Karim Lotfy', 'Amira Saad', 'Medhat Ramadan'],
  'Ear, Nose & Throat': ['Ayman Selim', 'Hala Gad', 'Osama Fahmy'],
};

// ---- patients: names are built from two lists so they are all different ----
const FEMALE = ['Mariam', 'Nada', 'Laila', 'Salma', 'Farah', 'Yasmin', 'Aya', 'Rana', 'Hana', 'Jana', 'Reem', 'Mai', 'Dalia', 'Noha', 'Nourhan', 'Habiba', 'Malak', 'Esraa', 'Menna', 'Shahd', 'Amira', 'Doaa', 'Rowan', 'Kholoud', 'Basma', 'Sondos', 'Nayera', 'Hagar', 'Eman', 'Judy', 'Lamar', 'Nermeen', 'Radwa', 'Samar', 'Tasneem'];
const MALE = ['Mahmoud', 'Karim', 'Hossam', 'Ahmed', 'Mostafa', 'Omar', 'Ziad', 'Bassem', 'Ali', 'Ehab', 'Adham', 'Sherif', 'Tamer', 'Mohab', 'Hazem', 'Youssef', 'Marwan', 'Abdelrahman', 'Ibrahim', 'Moaz', 'Seif', 'Anas', 'Hatem', 'Wael', 'Fady', 'Yehia', 'Khaled', 'Ramy', 'Tarek', 'Eyad', 'Fares', 'Gamal', 'Hisham', 'Islam', 'Nabil'];
const LAST = ['Ibrahim', 'Hassan', 'Samy', 'Magdy', 'Walid', 'Gamal', 'Emad', 'Ashraf', 'Medhat', 'Osama', 'Khalil', 'Zaki', 'Hosny', 'Refaat', 'Adel', 'Tarek', 'Sayed', 'Nabil', 'Hatem', 'Ayman', 'Fekry', 'Salem', 'Ehab', 'Anis', 'Yousry', 'Maher', 'Gouda', 'Soliman', 'Barakat', 'Fathy', 'Reda', 'Sherif', 'Hany', 'Yehia', 'Mourad'];

const CITIES = ['Cairo, Egypt', 'Giza, Egypt', 'Alexandria, Egypt', 'Mansoura, Egypt', 'Tanta, Egypt', 'Assiut, Egypt', 'Luxor, Egypt', 'Aswan, Egypt', 'Zagazig, Egypt', 'Port Said, Egypt'];
const BLOOD = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const BLOOD_WEIGHTS = [0, 0, 1, 2, 2, 3, 4, 4, 4, 5, 6, 7]; // mostly the common groups
const ALLERGIES = ['Penicillin', 'Peanuts', 'Dust', 'Latex', 'Aspirin', 'Pollen'];
const CONDITIONS = ['Hypertension', 'Type 2 diabetes', 'Asthma', 'Mild anemia', 'Hypothyroidism', 'High cholesterol', 'Migraine'];

// name, unit, normal min, normal max, [lowest, highest] values we generate
const LABS = [
  ['Hemoglobin', 'g/dL', 12, 16, [9, 17]], ['Fasting Glucose', 'mg/dL', 70, 100, [65, 190]], ['HbA1c', '%', 4, 5.6, [4.2, 9]],
  ['Total Cholesterol', 'mg/dL', 125, 200, [140, 280]], ['Vitamin D', 'ng/mL', 30, 100, [12, 70]], ['Creatinine', 'mg/dL', 0.6, 1.2, [0.5, 1.8]],
  ['TSH', 'mIU/L', 0.4, 4, [0.2, 8]], ['ALT', 'U/L', 7, 56, [10, 90]], ['Platelets', '10^3/uL', 150, 450, [110, 480]],
];
const MEDS = [
  ['Paracetamol', '500 mg', 'When needed'], ['Vitamin D3', '1000 IU', 'Once daily'], ['Metformin', '850 mg', 'Twice daily'],
  ['Amlodipine', '5 mg', 'Once daily'], ['Atorvastatin', '20 mg', 'Once daily at night'], ['Omeprazole', '20 mg', 'Once daily before breakfast'],
  ['Levothyroxine', '50 mcg', 'Once daily in the morning'], ['Salbutamol inhaler', '100 mcg', 'When needed'], ['Ferrous sulfate', '325 mg', 'Twice daily'],
  ['Ibuprofen', '400 mg', 'Three times daily after meals'], ['Cetirizine', '10 mg', 'Once daily'], ['Loratadine', '10 mg', 'Once daily'],
];
const REASONS = {
  Cardiology: ['Chest discomfort', 'Blood pressure follow-up', 'ECG review'], 'Internal Medicine': ['Routine check-up', 'Fatigue', 'Follow-up of lab results'],
  Dermatology: ['Skin rash', 'Acne treatment', 'Hair loss'], Pediatrics: ['Vaccination', 'Fever', 'Growth check'], Orthopedics: ['Knee pain', 'Back pain', 'Sports injury'],
  'Gynecology & Obstetrics': ['Pregnancy follow-up', 'Routine check-up', 'Irregular cycle'], Neurology: ['Recurrent headache', 'Dizziness', 'Sleep problems'],
  Endocrinology: ['Diabetes follow-up', 'Thyroid review', 'Weight management'], Ophthalmology: ['Blurred vision', 'Eye exam', 'Dry eyes'],
  'Ear, Nose & Throat': ['Sore throat', 'Sinus pain', 'Hearing check'],
};
const NOTES = [
  'Patient reviewed. Advised rest, hydration and a follow-up visit in two weeks.',
  'Lab results discussed with the patient. Lifestyle changes recommended; recheck in three months.',
  'Symptoms are improving on the current treatment. Continue the same plan.',
  'Blood pressure measured and within the acceptable range. Keep monitoring at home.',
  'Medication adjusted today. Patient counselled about possible side effects.',
];
const PATIENT_MSGS = ['Hello doctor, I have a question about my medication.', 'Good morning, can I move my appointment to next week?', 'Thank you for the visit, I feel much better.', 'Doctor, the symptoms came back last night. What should I do?'];
const DOCTOR_MSGS = ['Hello, please keep taking it as prescribed and tell me if anything changes.', 'Yes, you can book any free slot next week from the appointments page.', 'Glad to hear that. Keep following the plan and see you at the next visit.', 'Please book an earlier appointment so I can examine you.'];

async function seedBulk({ doctor, doctor2, patients: basePatients }) {
  const hash = await bcrypt.hash(PASSWORD, env.bcryptRounds); // one hash for the shared demo password (fast seeding)

  // ---------- doctors ----------
  await User.updateOne({ _id: doctor._id }, { specialty: 'Cardiology' });
  await User.updateOne({ _id: doctor2._id }, { specialty: 'Internal Medicine' });
  const doctors = [{ _id: doctor._id, name: doctor.name, specialty: 'Cardiology' }, { _id: doctor2._id, name: doctor2.name, specialty: 'Internal Medicine' }];
  const doctorDocs = [];
  let n = 3;
  Object.entries(SPECIALTIES).forEach(([specialty, names]) => names.forEach((name) => {
    doctorDocs.push({ name: `Dr. ${name}`, email: `doctor${n}@ehr.demo`, password: hash, role: 'doctor', specialty, phone: `0101${String(2000000 + n * 137).slice(0, 7)}` });
    n += 1;
  }));
  const createdDoctors = await User.insertMany(doctorDocs);
  createdDoctors.forEach((d) => doctors.push({ _id: d._id, name: d.name, specialty: d.specialty }));

  // ---------- patients ----------
  const userDocs = [];
  const profiles = [];
  for (let i = 0; i < TOTAL_PATIENTS - basePatients.length; i += 1) {
    const female = i % 2 === 0;
    const first = (female ? FEMALE : MALE)[Math.floor(i / 2) % (female ? FEMALE : MALE).length];
    const last = LAST[(i * 7 + Math.floor(i / 5)) % LAST.length];
    userDocs.push({ name: `${first} ${last}`, email: `patient${i + 3}@ehr.demo`, password: hash, role: 'patient' });
    profiles.push({ female });
  }
  const createdUsers = await User.insertMany(userDocs);

  const patientDocs = createdUsers.map((u, i) => {
    const primary = i % doctors.length;
    const linked = [...new Set([primary, (primary + 3 + (i % 5)) % doctors.length, (primary + 11 + (i % 7)) % doctors.length])].map((x) => doctors[x]._id);
    const chronic = rand() < 0.45 ? [pick(CONDITIONS)] : [];
    return {
      user: u._id, gender: profiles[i].female ? 'female' : 'male', bloodType: BLOOD[pick(BLOOD_WEIGHTS)],
      dateOfBirth: new Date(Date.UTC(1948 + Math.floor(rand() * 62), Math.floor(rand() * 12), 1 + Math.floor(rand() * 28))),
      doctors: linked, phone: `011${String(10000000 + Math.floor(rand() * 89999999))}`, address: pick(CITIES),
      height: profiles[i].female ? between(150, 175) : between(162, 192), weight: profiles[i].female ? between(48, 92) : between(60, 115),
      allergies: rand() < 0.25 ? [pick(ALLERGIES)] : [], chronicConditions: chronic,
      medicalHistory: chronic.length ? `Known case of ${chronic[0].toLowerCase()}, on regular follow-up.` : undefined,
    };
  });
  const createdPatients = await Patient.insertMany(patientDocs);

  // the 2 original patients also get two extra doctors, so every patient sees several doctors
  await Patient.updateOne({ _id: basePatients[0]._id }, { $addToSet: { doctors: { $each: [doctors[4]._id, doctors[7]._id] } } });
  await Patient.updateOne({ _id: basePatients[1]._id }, { $addToSet: { doctors: { $each: [doctors[9]._id, doctors[12]._id] } } });

  // ---------- records ----------
  const labs = []; const meds = []; const appts = []; const notes = []; const msgs = [];
  const docById = new Map(doctors.map((d) => [String(d._id), d]));
  createdPatients.forEach((p, i) => {
    const ids = p.doctors.map(String);
    const primary = docById.get(ids[0]);
    const other = docById.get(ids[1]);

    // 3 lab results, about 1 in 3 abnormal
    for (let k = 0; k < 3; k += 1) {
      const [testName, unit, min, max, [lo, hi]] = LABS[(i + k * 3) % LABS.length];
      const abnormal = rand() < 0.35;
      const value = abnormal ? (rand() < 0.5 ? between(lo, min - (min - lo) * 0.1, 1) : between(max + (hi - max) * 0.1, hi, 1)) : between(min, max, 1);
      labs.push({ patient: p._id, orderedBy: primary._id, testName, value, unit, referenceMin: min, referenceMax: max, date: daysAgo(3 + k * 9 + (i % 6)) });
    }
    // 1-2 medications (one may be stopped)
    for (let k = 0; k < 1 + (i % 2); k += 1) {
      const [name, dose, frequency] = MEDS[(i * 3 + k * 5) % MEDS.length];
      const stopped = k === 1 && i % 4 === 0;
      meds.push({ patient: p._id, doctor: (k === 0 ? primary : other)._id, name, dose, frequency, startDate: daysAgo(15 + ((i * 7) % 90)), ...(stopped && { isActive: false, endDate: daysAgo(5) }) });
    }
    // appointments: 1 done, 1 upcoming, some cancelled, some today
    appts.push({ patient: p._id, doctor: primary._id, date: daysAgo(7 + (i % 40)), reason: pick(REASONS[primary.specialty]), status: 'completed' });
    appts.push({ patient: p._id, doctor: primary._id, date: at(1 + (i % 21), 9 + (i % 8), (i % 2) * 30), reason: pick(REASONS[primary.specialty]), status: 'scheduled' });
    appts.push({ patient: p._id, doctor: other._id, date: at(2 + (i % 14), 10 + (i % 6)), reason: pick(REASONS[other.specialty]), status: 'scheduled' });
    if (i % 5 === 0) appts.push({ patient: p._id, doctor: other._id, date: daysAgo(20 + (i % 15)), reason: pick(REASONS[other.specialty]), status: 'cancelled' });
    if (i % 4 === 0) appts.push({ patient: p._id, doctor: primary._id, date: at(0, 9 + ((i / 4) % 9)), reason: pick(REASONS[primary.specialty]), status: 'scheduled' }); // today
    // note
    notes.push({ patient: p._id, doctor: primary._id, text: pick(NOTES), createdAt: daysAgo(2 + (i % 30)) });
    // conversation for about 1 in 4 patients
    if (i % 4 === 1) {
      const t = i % PATIENT_MSGS.length;
      msgs.push({ patient: p._id, doctor: primary._id, sender: 'patient', text: PATIENT_MSGS[t], createdAt: new Date(Date.now() - (600 + i * 7) * 60000), readAt: new Date() });
      msgs.push({ patient: p._id, doctor: primary._id, sender: 'doctor', text: DOCTOR_MSGS[t], createdAt: new Date(Date.now() - (300 + i * 5) * 60000), ...(i % 8 === 1 ? {} : { readAt: new Date() }) });
    }
  });

  await Promise.all([LabResult.insertMany(labs), Medication.insertMany(meds), Appointment.insertMany(appts), Note.insertMany(notes), Message.insertMany(msgs)]);
  return { doctors: doctors.length, patients: createdPatients.length + basePatients.length };
}

module.exports = seedBulk;
