/**
 * Calls a RUNNING server (after `npm run seed:users`) and stores the real responses in postman/examples.json,
 * so the Postman collection ships with REAL example responses (the frontend must be fed these - not descriptions).
 *   BASE_URL=http://localhost:5000/api/v1 node scripts/captureExamples.js
 */
const fs = require('fs');
const path = require('path');
const endpoints = require('./endpoints');
const BASE = process.env.BASE_URL || 'http://localhost:5000/api/v1';

(async () => {
  const vars = {};
  const out = {};
  const get = (obj, p) => p.split('.').reduce((o, k) => (o ? o[k] : undefined), obj);
  const fill = (s) => s.replace(/{{(\w+)}}/g, (m, k) => vars[k] || m);
  const fillDeep = (v) => JSON.parse(fill(JSON.stringify(v)));

  const call = async (e) => {
    const headers = { 'Content-Type': 'application/json' };
    if (e.role) headers.Authorization = `Bearer ${vars[e.role]}`;
    const res = await fetch(BASE + fill(e.path), {
      method: e.method, headers, body: e.body ? JSON.stringify(fillDeep(e.body)) : undefined,
    });
    return { status: res.status, body: await res.json().catch(() => null) };
  };

  // 1. tokens + ids
  for (const e of endpoints.filter((x) => x.saveToken)) {
    const r = await call(e);
    vars[e.saveToken] = r.body.data.token;
    if (e.saveToken === 'tokenDoctor') vars.doctorId = r.body.data.user.id;
  }
  const list = await call(endpoints.find((x) => x.name === 'My patients'));
  vars.patientId = list.body.data.patients[0].id;
  const me = await call(endpoints.find((x) => x.name === 'My profile'));
  vars.patientId = me.body.data.patient.id;
  // other doctor's patient: ask the admin for users, then find patient2 via audit-less route -> read from seed output env
  vars.otherPatientId = process.env.OTHER_PATIENT_ID || '000000000000000000000000';

  // 2. every implemented endpoint
  for (const e of endpoints) {
    if (e.impl || e.skipCapture) continue;
    const r = await call(e);
    if (e.saveVar) Object.entries(e.saveVar).forEach(([k, p]) => (vars[k] = get(r.body, p)));
    if (r.body && r.body.data && r.body.data.token) r.body.data.token = '<jwt-token>';
    out[e.name] = r;
    console.log(String(r.status), e.method, e.name);
  }
  fs.writeFileSync(path.join(__dirname, '../postman/examples.json'), JSON.stringify(out, null, 2));
})();
