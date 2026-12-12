const h = require('./helpers');
const AuditLog = require('../src/models/AuditLog');
const Patient = require('../src/models/Patient');

beforeAll(h.connect);
afterAll(h.disconnect);
beforeEach(h.reset);

const flush = () => new Promise((r) => setTimeout(r, 150));
const API = '/api/v1';

async function world() {
  const doctor1 = await h.makeUser('doctor', 'd1@test.com');
  const doctor2 = await h.makeUser('doctor', 'd2@test.com');
  const admin = await h.makeUser('admin', 'a@test.com');
  const p1 = await h.makePatient('p1@test.com', [doctor1.user]);
  const p2 = await h.makePatient('p2@test.com', [doctor2.user]);
  return { doctor1, doctor2, admin, p1, p2 };
}
const lab = (value, extra = {}) => ({ testName: 'Hemoglobin', value, unit: 'g/dL', referenceMin: 12, referenceMax: 16, ...extra });
const addLab = (w, body, who = w.doctor1, patient = w.p1) =>
  h.api().post(`${API}/patients/${patient.patient._id}/lab-results`).set(h.auth(who.token)).send(body);

describe('LabResult.status is computed by the backend', () => {
  it('low / high / normal (boundaries are normal)', async () => {
    const w = await world();
    expect((await addLab(w, lab(9.8))).body.data.labResult.status).toBe('low');
    expect((await addLab(w, lab(17))).body.data.labResult.status).toBe('high');
    expect((await addLab(w, lab(14))).body.data.labResult.status).toBe('normal');
    expect((await addLab(w, lab(12))).body.data.labResult.status).toBe('normal');
    expect((await addLab(w, lab(16))).body.data.labResult.status).toBe('normal');
  });
  it('ignores a client status and recomputes on update', async () => {
    const w = await world();
    const created = await addLab(w, lab(9.8, { status: 'normal' }));
    expect(created.body.data.labResult.status).toBe('low');
    const upd = await h.api().patch(`${API}/patients/${w.p1.patient._id}/lab-results/${created.body.data.labResult.id}`).set(h.auth(w.doctor1.token)).send({ value: 20 });
    expect(upd.body.data.labResult.status).toBe('high');
  });
  it('validates input (400) and keeps the contract shape', async () => {
    const w = await world();
    expect((await addLab(w, { testName: 'X' })).status).toBe(400);
    expect((await addLab(w, lab(5, { referenceMin: 20, referenceMax: 10 }))).status).toBe(400);
    const ok = await addLab(w, lab(9.8));
    expect(Object.keys(ok.body.data.labResult)).toEqual(expect.arrayContaining(['id', 'patient', 'testName', 'value', 'unit', 'referenceMin', 'referenceMax', 'status', 'date', 'orderedBy']));
  });
});

describe('patient reads own records only', () => {
  it('lists own lab results with pagination + status filter', async () => {
    const w = await world();
    await addLab(w, lab(9.8)); await addLab(w, lab(14)); await addLab(w, lab(14), w.doctor2, w.p2);
    const all = await h.api().get(`${API}/me/lab-results?page=1&limit=10&sort=-date`).set(h.auth(w.p1.token));
    expect(all.body.results).toBe(2);
    expect(all.body.pagination).toEqual({ page: 1, limit: 10, total: 2, totalPages: 1 });
    const low = await h.api().get(`${API}/me/lab-results?status=low`).set(h.auth(w.p1.token));
    expect(low.body.data.labResults.map((l) => l.status)).toEqual(['low']);
  });
  it('patient cannot write (403/404) nor read another patient (403)', async () => {
    const w = await world();
    expect((await addLab(w, lab(9.8), w.p1)).status).toBe(403);
    expect((await h.api().post(`${API}/me/lab-results`).set(h.auth(w.p1.token)).send(lab(9.8))).status).toBe(404);
    const other = await h.api().get(`${API}/me/medications?patient=${w.p2.patient._id}`).set(h.auth(w.p1.token));
    expect(other.status).toBe(403);
  });
});

describe('doctor ownership', () => {
  it('403 on every record type for a patient that is not his', async () => {
    const w = await world();
    const id = w.p2.patient._id;
    for (const seg of ['lab-results', 'medications', 'appointments', 'notes']) {
      expect((await h.api().get(`${API}/patients/${id}/${seg}`).set(h.auth(w.doctor1.token))).status).toBe(403);
    }
    expect((await addLab(w, lab(9.8), w.doctor1, w.p2)).status).toBe(403);
  });
  it('admin never sees medical content; anonymous gets 401', async () => {
    const w = await world();
    expect((await h.api().get(`${API}/patients/${w.p1.patient._id}/lab-results`).set(h.auth(w.admin.token))).status).toBe(403);
    expect((await h.api().get(`${API}/me/lab-results`).set(h.auth(w.admin.token))).status).toBe(403);
    expect((await h.api().get(`${API}/doctor/lab-results`).set(h.auth(w.admin.token))).status).toBe(403);
    expect((await h.api().get(`${API}/me/lab-results`)).status).toBe(401);
  });
  it('aggregated doctor lists contain ONLY his patients', async () => {
    const w = await world();
    await addLab(w, lab(9.8)); await addLab(w, lab(14), w.doctor2, w.p2);
    const res = await h.api().get(`${API}/doctor/lab-results`).set(h.auth(w.doctor1.token));
    expect(res.body.data.labResults).toHaveLength(1);
    expect(res.body.data.labResults[0].patientInfo.name).toEqual(expect.any(String));
    const probe = await h.api().get(`${API}/doctor/lab-results?patient=${w.p2.patient._id}`).set(h.auth(w.doctor1.token));
    expect(probe.body.data.labResults).toHaveLength(0);
  });
});

describe('medications, appointments, notes', () => {
  it('doctor prescribes + stops; patient sees it', async () => {
    const w = await world();
    const base = `${API}/patients/${w.p1.patient._id}/medications`;
    const created = await h.api().post(base).set(h.auth(w.doctor1.token)).send({ name: 'Ferrous sulfate', dose: '325 mg', frequency: 'twice daily' });
    expect(created.status).toBe(201);
    const stopped = await h.api().patch(`${base}/${created.body.data.medication.id}`).set(h.auth(w.doctor1.token)).send({ isActive: false });
    expect(stopped.body.data.medication.isActive).toBe(false);
    const mine = await h.api().get(`${API}/me/medications?isActive=false`).set(h.auth(w.p1.token));
    expect(mine.body.data.medications[0].doctorInfo.name).toEqual(expect.any(String));
  });
  it('a medication of another patient is 404 (no cross-patient edit)', async () => {
    const w = await world();
    const m = await h.api().post(`${API}/patients/${w.p2.patient._id}/medications`).set(h.auth(w.doctor2.token)).send({ name: 'A', dose: '1', frequency: 'daily' });
    const res = await h.api().patch(`${API}/patients/${w.p1.patient._id}/medications/${m.body.data.medication.id}`).set(h.auth(w.doctor1.token)).send({ isActive: false });
    expect(res.status).toBe(404);
  });
  it('appointments: doctor books/cancels; patient books with ANY active doctor (which links him) and can only cancel', async () => {
    const w = await world();
    const future = new Date(Date.now() + 3 * 86400000).toISOString();
    const booked = await h.api().post(`${API}/patients/${w.p1.patient._id}/appointments`).set(h.auth(w.doctor1.token)).send({ date: future, reason: 'Follow-up' });
    expect(booked.body.data.appointment.status).toBe('scheduled');
    const c1 = await h.api().patch(`${API}/patients/${w.p1.patient._id}/appointments/${booked.body.data.appointment.id}`).set(h.auth(w.doctor1.token)).send({ status: 'cancelled' });
    expect(c1.body.data.appointment.status).toBe('cancelled');

    const mine = await h.api().post(`${API}/me/appointments`).set(h.auth(w.p1.token)).send({ doctor: String(w.doctor1.user._id), date: future });
    expect(mine.status).toBe(201);
    // booking with a doctor he is not linked to yet is allowed and creates the care link
    expect((await h.api().get(`${API}/patients/${w.p1.patient._id}`).set(h.auth(w.doctor2.token))).status).toBe(403);
    expect((await h.api().post(`${API}/me/appointments`).set(h.auth(w.p1.token)).send({ doctor: String(w.doctor2.user._id), date: future })).status).toBe(201);
    expect((await h.api().get(`${API}/patients/${w.p1.patient._id}`).set(h.auth(w.doctor2.token))).status).toBe(200);
    // ... but only with a real, active doctor
    const admin = await h.makeUser('admin', 'adm@test.com');
    expect((await h.api().post(`${API}/me/appointments`).set(h.auth(w.p1.token)).send({ doctor: String(admin.user._id), date: future })).status).toBe(404);
    expect((await h.api().post(`${API}/me/appointments`).set(h.auth(w.p1.token)).send({ doctor: '64b7f0f0f0f0f0f0f0f0f0f0', date: future })).status).toBe(404);
    expect((await h.api().post(`${API}/me/appointments`).set(h.auth(w.p1.token)).send({ doctor: String(w.doctor1.user._id), date: '2020-01-01T10:00:00.000Z' })).status).toBe(400);
    const id = mine.body.data.appointment.id;
    expect((await h.api().patch(`${API}/me/appointments/${id}`).set(h.auth(w.p1.token)).send({ status: 'completed' })).status).toBe(400);
    expect((await h.api().patch(`${API}/me/appointments/${id}`).set(h.auth(w.p1.token)).send({ status: 'cancelled' })).body.data.appointment.status).toBe('cancelled');
  });
  it('doctor directory: a patient lists every ACTIVE doctor (flagged when already his); other roles are refused', async () => {
    const w = await world();
    const off = await h.makeUser('doctor', 'off@test.com', { isActive: false });
    const res = await h.api().get(`${API}/me/doctors`).set(h.auth(w.p1.token));
    expect(res.status).toBe(200);
    const ids = res.body.data.doctors.map((d) => d.id);
    expect(ids).toEqual(expect.arrayContaining([String(w.doctor1.user._id), String(w.doctor2.user._id)]));
    expect(ids).not.toContain(String(off.user._id));
    expect(res.body.data.doctors.find((d) => d.id === String(w.doctor1.user._id)).isMine).toBe(true);
    expect(res.body.data.doctors.find((d) => d.id === String(w.doctor2.user._id)).isMine).toBe(false);
    expect(res.body.data.doctors[0].email).toBeUndefined();
    expect((await h.api().get(`${API}/me/doctors`).set(h.auth(w.doctor1.token))).status).toBe(403);
    expect((await h.api().get(`${API}/me/doctors`)).status).toBe(401);
  });
  it('notes: only the author can change; other doctors and the patient can read', async () => {
    const w = await world();
    const extra = await h.makeUser('doctor', 'd3@test.com');
    await Patient.updateOne({ _id: w.p1.patient._id }, { $push: { doctors: extra.user._id } });
    const base = `${API}/patients/${w.p1.patient._id}/notes`;
    const created = await h.api().post(base).set(h.auth(w.doctor1.token)).send({ text: 'Recheck CBC' });
    const nid = created.body.data.note.id;
    expect((await h.api().patch(`${base}/${nid}`).set(h.auth(extra.token)).send({ text: 'hijack' })).status).toBe(403);
    expect((await h.api().get(base).set(h.auth(extra.token))).body.data.notes).toHaveLength(1);
    expect((await h.api().patch(`${base}/${nid}`).set(h.auth(w.doctor1.token)).send({ text: 'Updated' })).body.data.note.text).toBe('Updated');
    expect((await h.api().get(`${API}/me/notes`).set(h.auth(w.p1.token))).body.data.notes[0].text).toBe('Updated');
    expect((await h.api().delete(`${base}/${nid}`).set(h.auth(w.doctor1.token))).status).toBe(200);
    expect((await h.api().post(base).set(h.auth(w.p1.token)).send({ text: 'x' })).status).toBe(403);
  });
});

describe('audit log covers the new records', () => {
  it('logs CREATE with resourceId, READ, and the DENIED attempt (403)', async () => {
    const w = await world();
    const c = await addLab(w, lab(9.8));
    await h.api().get(`${API}/me/lab-results`).set(h.auth(w.p1.token));
    await h.api().get(`${API}/patients/${w.p2.patient._id}/lab-results`).set(h.auth(w.doctor1.token));
    await flush();
    const logs = await AuditLog.find().sort('createdAt');
    const created = logs.find((l) => l.action === 'CREATE' && l.resource === 'LabResult');
    expect(created.resourceId).toBe(c.body.data.labResult.id);
    expect(logs.some((l) => l.action === 'READ' && l.resource === 'LabResult' && l.statusCode === 200)).toBe(true);
    expect(logs.some((l) => l.statusCode === 403 && String(l.patient) === String(w.p2.patient._id))).toBe(true);
  });
});

describe('additive endpoints', () => {
  it('patient edits demographics; doctor edits clinical summary; admin sees stats without medical data', async () => {
    const w = await world();
    const prof = await h.api().patch(`${API}/me/profile`).set(h.auth(w.p1.token)).send({ phone: '01000000000', height: 170, name: 'New Name' });
    expect(prof.body.data.patient).toMatchObject({ phone: '01000000000', height: 170, name: 'New Name' });
    const clin = await h.api().patch(`${API}/patients/${w.p1.patient._id}`).set(h.auth(w.doctor1.token)).send({ allergies: ['Penicillin'] });
    expect(clin.body.data.patient.allergies).toEqual(['Penicillin']);
    expect((await h.api().patch(`${API}/patients/${w.p1.patient._id}`).set(h.auth(w.p1.token)).send({ allergies: [] })).status).toBe(403);

    await h.api().post(`${API}/patients/${w.p1.patient._id}/appointments`).set(h.auth(w.doctor1.token)).send({ date: new Date().toISOString(), reason: 'secret diagnosis' });
    const stats = await h.api().get(`${API}/admin/stats`).set(h.auth(w.admin.token));
    expect(stats.body.data.stats).toMatchObject({ doctors: 2, patients: 2, appointments: { total: 1 } });
    const appts = await h.api().get(`${API}/admin/appointments`).set(h.auth(w.admin.token));
    expect(appts.body.data.appointments[0].reason).toBeUndefined();
    const pats = await h.api().get(`${API}/admin/patients`).set(h.auth(w.admin.token));
    expect(pats.body.data.patients[0].allergies).toBeUndefined();
    expect((await h.api().get(`${API}/admin/stats`).set(h.auth(w.doctor1.token))).status).toBe(403);
  });
});
