const h = require('./helpers');
const User = require('../src/models/User');
const Patient = require('../src/models/Patient');

beforeAll(h.connect);
afterAll(h.disconnect);
beforeEach(h.reset);

const valid = { name: 'Sara Mohamed', email: 'Sara@Test.com', password: 'Passw0rd!' };

describe('POST /auth/register', () => {
  it('creates a patient (+ patient profile), returns token and never the password', async () => {
    const res = await h.api().post('/api/v1/auth/register').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('success');
    expect(res.body.data.token).toEqual(expect.any(String));
    expect(res.body.data.user).toMatchObject({ email: 'sara@test.com', role: 'patient', isActive: true });
    expect(res.body.data.user.id).toEqual(expect.any(String));
    expect(res.body.data.user.password).toBeUndefined();
    expect(await Patient.countDocuments()).toBe(1);
  });

  it('ignores a role sent by the client (always patient)', async () => {
    const res = await h.api().post('/api/v1/auth/register').send({ ...valid, role: 'admin' });
    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe('patient');
  });

  it('stores the password hashed', async () => {
    await h.api().post('/api/v1/auth/register').send(valid);
    const u = await User.findOne({ email: 'sara@test.com' }).select('+password');
    expect(u.password).not.toBe(valid.password);
    expect(u.password).toMatch(/^\$2[aby]\$/);
  });

  it('400 on weak password / bad email / duplicate email (jSend fail)', async () => {
    let res = await h.api().post('/api/v1/auth/register').send({ ...valid, password: 'short' });
    expect(res.status).toBe(400);
    expect(res.body.status).toBe('fail');
    expect(res.body.data.message).toEqual(expect.any(String));

    res = await h.api().post('/api/v1/auth/register').send({ ...valid, email: 'nope' });
    expect(res.status).toBe(400);

    await h.api().post('/api/v1/auth/register').send(valid);
    res = await h.api().post('/api/v1/auth/register').send(valid);
    expect(res.status).toBe(400);
    expect(res.body.data.message).toMatch(/already in use/i);
  });
});

describe('POST /auth/login', () => {
  beforeEach(() => h.api().post('/api/v1/auth/register').send(valid));

  it('logs in and returns a token', async () => {
    const res = await h.api().post('/api/v1/auth/login').send({ email: 'sara@test.com', password: valid.password });
    expect(res.status).toBe(200);
    expect(res.body.data.token).toEqual(expect.any(String));
  });

  it('gives the SAME generic 401 for wrong password and unknown email', async () => {
    const a = await h.api().post('/api/v1/auth/login').send({ email: 'sara@test.com', password: 'Wrong123!' });
    const b = await h.api().post('/api/v1/auth/login').send({ email: 'ghost@test.com', password: 'Wrong123!' });
    expect(a.status).toBe(401);
    expect(b.status).toBe(401);
    expect(a.body).toEqual(b.body);
    expect(a.body.data.message).toBe('Email or password is incorrect');
  });

  it('403 for a disabled account (after correct password)', async () => {
    await User.updateOne({ email: 'sara@test.com' }, { isActive: false });
    const res = await h.api().post('/api/v1/auth/login').send({ email: 'sara@test.com', password: valid.password });
    expect(res.status).toBe(403);
  });
});

describe('protected routes / tokens', () => {
  it('401 without token, with garbage token', async () => {
    expect((await h.api().get('/api/v1/auth/me')).status).toBe(401);
    expect((await h.api().get('/api/v1/auth/me').set('Authorization', 'Bearer abc')).status).toBe(401);
  });

  it('GET /auth/me returns the current user', async () => {
    const { token } = await h.makeUser('doctor', 'd@test.com');
    const res = await h.api().get('/api/v1/auth/me').set(h.auth(token));
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe('d@test.com');
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('a disabled user token stops working immediately', async () => {
    const { user, token } = await h.makeUser('doctor', 'd@test.com');
    await User.updateOne({ _id: user._id }, { isActive: false });
    expect((await h.api().get('/api/v1/auth/me').set(h.auth(token))).status).toBe(401);
  });
});

describe('PATCH /auth/update-password', () => {
  it('changes password, returns new token, old token dies', async () => {
    const { token } = await h.makeUser('patient', 'p@test.com');
    await new Promise((r) => setTimeout(r, 1100)); // iat is in whole seconds
    const res = await h.api().patch('/api/v1/auth/update-password').set(h.auth(token))
      .send({ currentPassword: 'Passw0rd!', newPassword: 'NewPassw0rd!' });
    expect(res.status).toBe(200);
    expect(res.body.data.token).toEqual(expect.any(String));

    expect((await h.api().get('/api/v1/auth/me').set(h.auth(token))).status).toBe(401);
    expect((await h.api().get('/api/v1/auth/me').set(h.auth(res.body.data.token))).status).toBe(200);
    const login = await h.api().post('/api/v1/auth/login').send({ email: 'p@test.com', password: 'NewPassw0rd!' });
    expect(login.status).toBe(200);
  });

  it('401 when the current password is wrong', async () => {
    const { token } = await h.makeUser('patient', 'p@test.com');
    const res = await h.api().patch('/api/v1/auth/update-password').set(h.auth(token))
      .send({ currentPassword: 'Nope1234', newPassword: 'NewPassw0rd!' });
    expect(res.status).toBe(401);
  });
});

describe('misc', () => {
  it('unknown route -> jSend 404', async () => {
    const res = await h.api().get('/api/v1/nothing');
    expect(res.status).toBe(404);
    expect(res.body.status).toBe('fail');
  });
  it('malformed JSON -> 400', async () => {
    const res = await h.api().post('/api/v1/auth/login').set('Content-Type', 'application/json').send('{bad');
    expect(res.status).toBe(400);
  });
  it('NoSQL injection in login is rejected', async () => {
    const res = await h.api().post('/api/v1/auth/login').send({ email: { $gt: '' }, password: 'x' });
    expect(res.status).toBe(400);
  });
});
