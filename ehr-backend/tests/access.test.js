const h = require('./helpers');
const AuditLog = require('../src/models/AuditLog');
const Patient = require('../src/models/Patient');

beforeAll(h.connect);
afterAll(h.disconnect);
beforeEach(h.reset);

// let the res.on('finish') audit write land
const flush = () => new Promise((r) => setTimeout(r, 150));

async function world() {
  const doctor1 = await h.makeUser('doctor', 'd1@test.com');
  const doctor2 = await h.makeUser('doctor', 'd2@test.com');
  const admin = await h.makeUser('admin', 'a@test.com');
  const p1 = await h.makePatient('p1@test.com', [doctor1.user]);
  const p2 = await h.makePatient('p2@test.com', [doctor2.user]);
  return { doctor1, doctor2, admin, p1, p2 };
}

describe('checkPatientAccess', () => {
  it('patient reads own profile (id comes from the token)', async () => {
    const w = await world();
    const res = await h.api().get('/api/v1/me/profile').set(h.auth(w.p1.token));
    expect(res.status).toBe(200);
    expect(res.body.data.patient.id).toBe(String(w.p1.patient._id));
    expect(res.body.data.patient.email).toBe('p1@test.com');
  });

  it('patient CANNOT read another patient (403) - via doctor route or ?patient=', async () => {
    const w = await world();
    let res = await h.api().get(`/api/v1/patients/${w.p2.patient._id}`).set(h.auth(w.p1.token));
    expect(res.status).toBe(403);
    expect(res.body).toEqual({ status: 'fail', data: { message: 'You do not have permission to perform this action' } });

    res = await h.api().get(`/api/v1/me/profile?patient=${w.p2.patient._id}`).set(h.auth(w.p1.token));
    expect(res.status).toBe(403);
    expect(res.body.data.message).toBe('You do not have access to this patient');
  });

  it('doctor reads HIS patient, but 403 for a patient that is not his', async () => {
    const w = await world();
    const ok = await h.api().get(`/api/v1/patients/${w.p1.patient._id}`).set(h.auth(w.doctor1.token));
    expect(ok.status).toBe(200);
    expect(ok.body.data.patient.name).toEqual(expect.any(String));

    const no = await h.api().get(`/api/v1/patients/${w.p2.patient._id}`).set(h.auth(w.doctor1.token));
    expect(no.status).toBe(403);
    expect(no.body.data.message).toBe('You do not have access to this patient');
  });

  it('doctor gets 403 (not 404) for non-existing / malformed ids', async () => {
    const w = await world();
    expect((await h.api().get('/api/v1/patients/6740a0aa11bb22cc33dd44ee').set(h.auth(w.doctor1.token))).status).toBe(403);
    expect((await h.api().get('/api/v1/patients/not-an-id').set(h.auth(w.doctor1.token))).status).toBe(403);
  });

  it('admin cannot see medical content (403) and anonymous gets 401', async () => {
    const w = await world();
    expect((await h.api().get(`/api/v1/patients/${w.p1.patient._id}`).set(h.auth(w.admin.token))).status).toBe(403);
    expect((await h.api().get('/api/v1/me/profile').set(h.auth(w.admin.token))).status).toBe(403);
    expect((await h.api().get(`/api/v1/patients/${w.p1.patient._id}`)).status).toBe(401);
  });

  it('doctor patient list shows only his patients, with search + pagination', async () => {
    const w = await world();
    const res = await h.api().get('/api/v1/doctor/patients?limit=5').set(h.auth(w.doctor1.token));
    expect(res.status).toBe(200);
    expect(res.body.results).toBe(1);
    expect(res.body.pagination).toEqual({ page: 1, limit: 5, total: 1, totalPages: 1 });
    expect(res.body.data.patients[0].id).toBe(String(w.p1.patient._id));

    const none = await h.api().get('/api/v1/doctor/patients?search=zzzz').set(h.auth(w.doctor1.token));
    expect(none.body.data.patients).toHaveLength(0);
  });
});

describe('Audit Log', () => {
  it('logs successful reads AND denied attempts, visible to the admin only', async () => {
    const w = await world();
    await h.api().get(`/api/v1/patients/${w.p1.patient._id}`).set(h.auth(w.doctor1.token)); // allowed
    await h.api().get(`/api/v1/patients/${w.p2.patient._id}`).set(h.auth(w.doctor1.token)); // denied
    await h.api().get('/api/v1/me/profile').set(h.auth(w.p1.token));
    await flush();

    expect(await AuditLog.countDocuments()).toBe(3);

    const res = await h.api().get('/api/v1/admin/audit-logs').set(h.auth(w.admin.token));
    expect(res.status).toBe(200);
    expect(res.body.pagination.total).toBe(3);
    const log = res.body.data.auditLogs.find((l) => l.statusCode === 403);
    expect(log).toMatchObject({ action: 'READ', resource: 'Patient', patient: String(w.p2.patient._id), user: String(w.doctor1.user._id) });
    expect(log.userInfo.role).toBe('doctor');
    expect(log.ip).toBeDefined();

    // filter by patient
    const f = await h.api().get(`/api/v1/admin/audit-logs?patient=${w.p1.patient._id}`).set(h.auth(w.admin.token));
    expect(f.body.pagination.total).toBe(2);

    // not for doctors / patients
    expect((await h.api().get('/api/v1/admin/audit-logs').set(h.auth(w.doctor1.token))).status).toBe(403);
    expect((await h.api().get('/api/v1/admin/audit-logs').set(h.auth(w.p1.token))).status).toBe(403);
  });
});

describe('Admin: users', () => {
  it('creates a doctor, lists/filters users, deactivates one', async () => {
    const w = await world();
    const create = await h.api().post('/api/v1/admin/users').set(h.auth(w.admin.token))
      .send({ name: 'Dr New', email: 'new@test.com', password: 'Passw0rd!', role: 'doctor' });
    expect(create.status).toBe(201);
    expect(create.body.data.user.role).toBe('doctor');
    expect(create.body.data.user.password).toBeUndefined();

    const bad = await h.api().post('/api/v1/admin/users').set(h.auth(w.admin.token))
      .send({ name: 'X Y', email: 'x@test.com', password: 'Passw0rd!', role: 'patient' });
    expect(bad.status).toBe(400);

    const list = await h.api().get('/api/v1/admin/users?role=doctor&limit=2&page=1&sort=-name').set(h.auth(w.admin.token));
    expect(list.status).toBe(200);
    expect(list.body.pagination).toMatchObject({ page: 1, limit: 2, total: 3, totalPages: 2 });

    const off = await h.api().patch(`/api/v1/admin/users/${create.body.data.user.id}`).set(h.auth(w.admin.token)).send({ isActive: false });
    expect(off.status).toBe(200);
    expect(off.body.data.user.isActive).toBe(false);
    const login = await h.api().post('/api/v1/auth/login').send({ email: 'new@test.com', password: 'Passw0rd!' });
    expect(login.status).toBe(403);
  });

  it('admin cannot demote / disable himself; non-admins cannot use /admin', async () => {
    const w = await world();
    const res = await h.api().patch(`/api/v1/admin/users/${w.admin.user._id}`).set(h.auth(w.admin.token)).send({ role: 'patient' });
    expect(res.status).toBe(400);
    expect((await h.api().get('/api/v1/admin/users').set(h.auth(w.doctor1.token))).status).toBe(403);
  });

  it('links doctors to a patient (and a doctor who loses the role loses access)', async () => {
    const w = await world();
    const res = await h.api().patch(`/api/v1/admin/patients/${w.p2.patient._id}/doctors`).set(h.auth(w.admin.token))
      .send({ doctors: [String(w.doctor1.user._id), String(w.doctor2.user._id)] });
    expect(res.status).toBe(200);
    expect(res.body.data.patient.doctors).toHaveLength(2);
    expect((await h.api().get(`/api/v1/patients/${w.p2.patient._id}`).set(h.auth(w.doctor1.token))).status).toBe(200);

    // linking a non-doctor is rejected
    const bad = await h.api().patch(`/api/v1/admin/patients/${w.p2.patient._id}/doctors`).set(h.auth(w.admin.token))
      .send({ doctors: [String(w.p1.user._id)] });
    expect(bad.status).toBe(400);

    // doctor1 becomes admin -> removed from every patient's doctors list
    await h.api().patch(`/api/v1/admin/users/${w.doctor1.user._id}`).set(h.auth(w.admin.token)).send({ role: 'admin' });
    const p = await Patient.findById(w.p2.patient._id);
    expect(p.doctors.map(String)).not.toContain(String(w.doctor1.user._id));
  });
});
