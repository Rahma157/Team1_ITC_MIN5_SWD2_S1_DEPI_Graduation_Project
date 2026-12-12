const h = require('./helpers');
const Patient = require('../src/models/Patient');

beforeAll(h.connect);
afterAll(h.disconnect);
beforeEach(h.reset);
const API = '/api/v1/fhir';

async function world() {
  const doctor1 = await h.makeUser('doctor', 'd1@test.com');
  const doctor2 = await h.makeUser('doctor', 'd2@test.com');
  const admin = await h.makeUser('admin', 'a@test.com');
  const p1 = await h.makePatient('p1@test.com', [doctor1.user]);
  const p2 = await h.makePatient('p2@test.com', [doctor2.user]);
  await Patient.updateOne({ _id: p1.patient._id }, { gender: 'female', dateOfBirth: new Date('1994-05-12'), bloodType: 'O+' });
  const base = `/api/v1/patients/${p1.patient._id}`;
  await h.api().post(`${base}/lab-results`).set(h.auth(doctor1.token)).send({ testName: 'Hemoglobin', value: 9.8, unit: 'g/dL', referenceMin: 12, referenceMax: 16 });
  await h.api().post(`${base}/medications`).set(h.auth(doctor1.token)).send({ name: 'Ferrous sulfate', dose: '325 mg', frequency: 'twice daily' });
  return { doctor1, doctor2, admin, p1, p2 };
}

describe('FHIR (read-only)', () => {
  it('Patient resource has the standard shape', async () => {
    const w = await world();
    const res = await h.api().get(`${API}/Patient/${w.p1.patient._id}`).set(h.auth(w.doctor1.token));
    expect(res.headers['content-type']).toMatch(/application\/fhir\+json/);
    expect(res.body).toMatchObject({ resourceType: 'Patient', id: String(w.p1.patient._id), gender: 'female', birthDate: '1994-05-12' });
    expect(res.body.generalPractitioner[0].reference).toBe(`Practitioner/${w.doctor1.user._id}`);
    expect(res.body.password).toBeUndefined();
  });
  it('Observation bundle maps value, range and interpretation', async () => {
    const w = await world();
    const res = await h.api().get(`${API}/Observation?patient=${w.p1.patient._id}`).set(h.auth(w.doctor1.token));
    expect(res.body).toMatchObject({ resourceType: 'Bundle', type: 'searchset', total: 1 });
    const o = res.body.entry[0].resource;
    expect(o).toMatchObject({ resourceType: 'Observation', status: 'final', code: { text: 'Hemoglobin' }, valueQuantity: { value: 9.8, unit: 'g/dL' } });
    expect(o.interpretation[0].coding[0].code).toBe('L');
    expect(o.referenceRange[0]).toMatchObject({ low: { value: 12 }, high: { value: 16 } });
  });
  it('MedicationRequest bundle maps a prescription', async () => {
    const w = await world();
    const res = await h.api().get(`${API}/MedicationRequest?patient=${w.p1.patient._id}`).set(h.auth(w.doctor1.token));
    const m = res.body.entry[0].resource;
    expect(m).toMatchObject({ resourceType: 'MedicationRequest', status: 'active', intent: 'order', medicationCodeableConcept: { text: 'Ferrous sulfate' } });
    expect(m.dosageInstruction[0].text).toBe('325 mg - twice daily');
  });
  it('same ownership rules as everything else', async () => {
    const w = await world();
    expect((await h.api().get(`${API}/Observation`).set(h.auth(w.p1.token))).body.total).toBe(1);
    expect((await h.api().get(`${API}/Patient/${w.p1.patient._id}`).set(h.auth(w.p2.token))).status).toBe(403);
    expect((await h.api().get(`${API}/MedicationRequest?patient=${w.p1.patient._id}`).set(h.auth(w.doctor2.token))).status).toBe(403);
    expect((await h.api().get(`${API}/Patient/${w.p1.patient._id}`).set(h.auth(w.admin.token))).status).toBe(403);
    expect((await h.api().get(`${API}/Patient/${w.p1.patient._id}`)).status).toBe(401);
    expect((await h.api().post(`${API}/Observation`).set(h.auth(w.doctor1.token)).send({})).status).toBe(404);
  });
});
