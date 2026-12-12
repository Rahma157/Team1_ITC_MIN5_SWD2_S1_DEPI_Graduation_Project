const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');
const Patient = require('../src/models/Patient');
const AuditLog = require('../src/models/AuditLog');
const LabResult = require('../src/models/LabResult');
const Medication = require('../src/models/Medication');
const Appointment = require('../src/models/Appointment');
const Note = require('../src/models/Note');
const Message = require('../src/models/Message');

let memoryServer;

/**
 * Uses TEST_MONGO_URI if you set it (e.g. a local mongod), otherwise starts an in-memory MongoDB
 * (mongodb-memory-server downloads the binary on the first run - needs internet once).
 */
exports.connect = async () => {
  let uri = process.env.TEST_MONGO_URI;
  if (!uri) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri('ehr-test');
  }
  await mongoose.connect(uri);
};

exports.disconnect = async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
};

exports.reset = async () => {
  await Promise.all([
    User.deleteMany({}), Patient.deleteMany({}), AuditLog.deleteMany({}),
    LabResult.deleteMany({}), Medication.deleteMany({}), Appointment.deleteMany({}), Note.deleteMany({}), Message.deleteMany({}),
  ]);
};

exports.api = () => request(app);

// create a user directly in the DB and return { user, token }
exports.makeUser = async (role, email, extra = {}) => {
  const user = await User.create({ name: `${role} ${email}`, email, password: 'Passw0rd!', role, ...extra });
  const res = await request(app).post('/api/v1/auth/login').send({ email, password: 'Passw0rd!' });
  return { user, token: res.body.data && res.body.data.token };
};

exports.makePatient = async (email, doctors = []) => {
  const { user, token } = await exports.makeUser('patient', email);
  const patient = await Patient.create({ user: user._id, doctors: doctors.map((d) => d._id) });
  return { user, token, patient };
};

exports.auth = (token) => ({ Authorization: `Bearer ${token}` });
