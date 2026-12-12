/** npm run postman  ->  postman/EHR-Portal.postman_collection.json  (import it in Postman) */
const fs = require('fs');
const path = require('path');
const endpoints = require('./endpoints');

const exFile = path.join(__dirname, '../postman/examples.json');
const examples = fs.existsSync(exFile) ? JSON.parse(fs.readFileSync(exFile, 'utf8')) : {};
const STATUS_TEXT = { 200: 'OK', 201: 'Created', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found' };

const url = (p) => {
  const [pathPart, qs] = p.split('?');
  return {
    raw: `{{baseUrl}}${p}`,
    host: ['{{baseUrl}}'],
    path: pathPart.split('/').filter(Boolean),
    query: qs ? qs.split('&').map((kv) => { const [key, value] = kv.split('='); return { key, value }; }) : undefined,
  };
};

const folders = {};
for (const e of endpoints) {
  const ex = examples[e.name];
  const item = {
    name: e.impl ? `${e.name}  [${e.impl}]` : e.name,
    request: {
      method: e.method,
      header: [{ key: 'Content-Type', value: 'application/json' }],
      url: url(e.path),
      description: e.impl ? `Implemented by ${e.impl}. Contract only - returns 404 until then.` : undefined,
    },
    response: [],
  };
  if (e.role) item.request.auth = { type: 'bearer', bearer: [{ key: 'token', value: `{{${e.role}}}`, type: 'string' }] };
  if (e.body) item.request.body = { mode: 'raw', raw: JSON.stringify(e.body, null, 2), options: { raw: { language: 'json' } } };

  const scripts = [];
  if (e.saveToken) scripts.push(`pm.collectionVariables.set('${e.saveToken}', pm.response.json().data.token);`);
  if (e.saveVar) Object.entries(e.saveVar).forEach(([k, p]) => scripts.push(`pm.collectionVariables.set('${k}', pm.response.json().${p});`));
  if (e.name === 'My patients' || e.name === 'My profile') scripts.push(`try { const j = pm.response.json().data; pm.collectionVariables.set('patientId', (j.patient || j.patients[0]).id); } catch (e) {}`);
  if (scripts.length) item.event = [{ listen: 'test', script: { type: 'text/javascript', exec: scripts } }];

  if (ex) {
    item.response.push({
      name: `${ex.status} ${STATUS_TEXT[ex.status] || ''}`.trim(),
      originalRequest: item.request,
      status: STATUS_TEXT[ex.status] || '',
      code: ex.status,
      _postman_previewlanguage: 'json',
      header: [{ key: 'Content-Type', value: 'application/json; charset=utf-8' }],
      body: JSON.stringify(ex.body, null, 2),
    });
  }
  (folders[e.folder] = folders[e.folder] || []).push(item);
}

const collection = {
  info: {
    name: 'EHR Patient Portal API',
    description: 'Run "Login (patient|doctor|admin)" first - tokens are saved automatically. Responses follow jSend. Items tagged [Person N] are contract-only until that person implements them.',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  },
  item: Object.entries(folders).map(([name, item]) => ({ name, item })),
  variable: [
    { key: 'baseUrl', value: 'http://localhost:5000/api/v1' },
    { key: 'tokenPatient', value: '' }, { key: 'tokenDoctor', value: '' }, { key: 'tokenAdmin', value: '' },
    { key: 'patientId', value: '' }, { key: 'otherPatientId', value: '' }, { key: 'doctorId', value: '' },
    { key: 'userId', value: '' }, { key: 'medicationId', value: '' }, { key: 'appointmentId', value: '' },
  ],
};

fs.writeFileSync(path.join(__dirname, '../postman/EHR-Portal.postman_collection.json'), JSON.stringify(collection, null, 2));
console.log('Wrote postman/EHR-Portal.postman_collection.json');
