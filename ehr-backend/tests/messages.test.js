const h = require('./helpers');

beforeAll(h.connect);
afterAll(h.disconnect);
beforeEach(h.reset);
const API = '/api/v1';

async function world() {
  const d1 = await h.makeUser('doctor', 'd1@test.com');
  const d2 = await h.makeUser('doctor', 'd2@test.com');
  const admin = await h.makeUser('admin', 'a@test.com');
  const p1 = await h.makePatient('p1@test.com', [d1.user]);
  const p2 = await h.makePatient('p2@test.com', [d2.user]);
  return { d1, d2, admin, p1, p2 };
}
const patientSends = (w, text, doctor = w.d1.user._id, who = w.p1) =>
  h.api().post(`${API}/me/messages`).set(h.auth(who.token)).send({ doctor: String(doctor), text });
const doctorSends = (w, text, patient = w.p1, who = w.d1) =>
  h.api().post(`${API}/patients/${patient.patient._id}/messages`).set(h.auth(who.token)).send({ text });

describe('messages', () => {
  it('patient <-> his own doctor, in order, with read tracking', async () => {
    const w = await world();
    expect((await patientSends(w, 'Hello doctor')).status).toBe(201);
    expect((await doctorSends(w, 'Hello, how can I help?')).body.data.message.sender).toBe('doctor');

    // the patient has 1 unread (the doctor's reply); the doctor has 1 unread (the patient's message)
    let mine = await h.api().get(`${API}/me/conversations`).set(h.auth(w.p1.token));
    expect(mine.body.data.conversations[0]).toMatchObject({ unread: 1, lastMessage: { text: 'Hello, how can I help?' } });
    let docs = await h.api().get(`${API}/doctor/conversations`).set(h.auth(w.d1.token));
    expect(docs.body.data.conversations).toHaveLength(1);
    expect(docs.body.data.conversations[0]).toMatchObject({ unread: 1, patient: { id: String(w.p1.patient._id) } });

    const thread = await h.api().get(`${API}/me/messages?doctor=${w.d1.user._id}`).set(h.auth(w.p1.token));
    expect(thread.body.data.messages.map((m) => m.text)).toEqual(['Hello doctor', 'Hello, how can I help?']);
    mine = await h.api().get(`${API}/me/conversations`).set(h.auth(w.p1.token));
    expect(mine.body.data.conversations[0].unread).toBe(0);
    docs = await h.api().get(`${API}/doctor/conversations`).set(h.auth(w.d1.token));
    expect(docs.body.data.conversations[0].unread).toBe(1); // the doctor has not opened it yet
  });
  it('patient can only message his own doctors; doctor only his own patients', async () => {
    const w = await world();
    expect((await patientSends(w, 'hi', w.d2.user._id)).status).toBe(403);
    expect((await h.api().get(`${API}/me/messages?doctor=${w.d2.user._id}`).set(h.auth(w.p1.token))).status).toBe(403);
    expect((await h.api().get(`${API}/me/messages`).set(h.auth(w.p1.token))).status).toBe(400);
    expect((await doctorSends(w, 'hi', w.p2)).status).toBe(403);
    expect((await h.api().get(`${API}/patients/${w.p2.patient._id}/messages`).set(h.auth(w.d1.token))).status).toBe(403);
  });
  it('conversations never leak other people; admin and anonymous are blocked; input validated', async () => {
    const w = await world();
    await patientSends(w, 'private', w.d2.user._id, w.p2);
    expect((await h.api().get(`${API}/doctor/conversations`).set(h.auth(w.d1.token))).body.data.conversations[0].lastMessage).toBeNull();
    expect((await h.api().get(`${API}/me/messages?doctor=${w.d1.user._id}`).set(h.auth(w.admin.token))).status).toBe(403);
    expect((await h.api().get(`${API}/doctor/conversations`).set(h.auth(w.admin.token))).status).toBe(403);
    expect((await h.api().get(`${API}/me/conversations`)).status).toBe(401);
    expect((await patientSends(w, '   ')).status).toBe(400);
  });
});
