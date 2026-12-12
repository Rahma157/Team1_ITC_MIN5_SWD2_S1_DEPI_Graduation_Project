# EHR Patient Portal — Backend API

Node 18+ · Express 4 · MongoDB/Mongoose · JWT · Zod · Jest.
This repo currently contains **Person 1 (Core Backend)**: Auth, Roles, `checkPatientAccess`, Audit Log, jSend/error handling, admin endpoints, Postman collection, deployment files, and the first entity template (`Patient`).

## Run it
```bash
npm install
cp .env.example .env        # set MONGO_URI and JWT_SECRET (>= 32 chars)
npm run seed:users          # demo accounts only (password for all: Demo@1234)
npm run seed                # FULL demo data: accounts + normal AND abnormal lab results, medications, appointments, notes
npm run dev                 # http://localhost:5000/api/v1
npm test                    # set TEST_MONGO_URI to use a local mongod, otherwise mongodb-memory-server is used
npm run postman             # regenerates postman/EHR-Portal.postman_collection.json
```
Demo accounts: `admin@ehr.demo`, `doctor@ehr.demo` (owns patient 1), `doctor2@ehr.demo` (owns patient 2), `patient@ehr.demo`, `patient2@ehr.demo`.

## Structure
```
src/
  config/        env (fail-fast), db
  models/        User, Patient, AuditLog (+ toJSON plugin: id instead of _id, no __v)
  middleware/    auth (protect, restrictTo) · checkPatientAccess · audit · validate · rateLimiters · errorHandler
  controllers/   auth, admin, patient (template entity)
  routes/        auth, admin, me, doctor, patients  → mounted in routes/index.js
  validators/    Zod schemas
  utils/         AppError, catchAsync, response (jSend), paginate, token
  seed/          seedUsers.js
tests/           25 tests: auth, ownership (patient↔patient, doctor↔doctor), audit log, admin
postman/         collection with REAL captured example responses
```

## Request pipeline (the "how does middleware work" answer)
```
/patients/:id/...   protect (401) → restrictTo('doctor') (403) → auditPatientRecord → checkPatientAccess (403) → validate (400) → controller
/me/...             protect → restrictTo('patient') → auditPatientRecord → checkPatientAccess (id from the TOKEN) → controller
/admin/...          protect → restrictTo('admin') → audit(...) → validate → controller
```
`audit` runs *before* `checkPatientAccess` and writes when the response finishes, so **denied attempts (403) are logged too**.

## Response shapes (jSend)
| | |
|---|---|
| success | `{ "status":"success", "data":{ "patient":{...} } }` |
| list | `{ "status":"success", "results":10, "pagination":{page,limit,total,totalPages}, "data":{ "patients":[...] } }` |
| fail 400/401/403/404 | `{ "status":"fail", "data":{ "message":"..." } }` (validation adds `data.errors:[{field,message}]`) |
| error 500 | `{ "status":"error", "message":"Something went wrong" }` |

Login/register return `{ status, data:{ token, user } }`. Send `Authorization: Bearer <token>`.

### Additive fields (safe for the frontend, ids stay ids)
- `Patient`: also `name`, `email` (and `doctorsInfo` on the file/profile). `user` and `doctors` remain id strings.
- `AuditLog`: also `statusCode`, `userInfo {name,email,role}`, `patientInfo {name}`.
- Route params for nested records: `/patients/:id/medications/:medId`, `/patients/:id/appointments/:appointmentId` (`:id` is always the Patient id).

## Endpoints implemented here
Auth: `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `PATCH /auth/update-password`
Patient: `GET /me/profile`
Doctor: `GET /doctor/patients`, `GET /patients/:id`
Admin: `GET|POST /admin/users`, `PATCH /admin/users/:id`, `PATCH /admin/patients/:id/doctors` (body `{doctors:[ids]}` replaces the list), `GET /admin/audit-logs` (filters: user, patient, action, resource, from, to)

## For Person 2 (Data Backend) — the template
1. Model: copy `models/Patient.js` (use `toJSONPlugin`, `patient` ref, indexes).
2. Validators: copy `validators/patientValidators.js` pattern (Zod; `listQuery` for pagination).
3. Controller: copy `controllers/patientController.js` — `catchAsync` + `paginate()` + `sendSuccess/sendList`. Use `req.patient._id` (already verified) — never re-check ownership.
4. Routes: create `express.Router({ mergeParams:true })` and mount in `routes/patientRoutes.js` (`router.use('/:id/lab-results', ...)`) and add the `/me/...` versions in `routes/meRoutes.js`. Auth, audit and ownership are already applied by the parent router.
5. Audit: automatic. Add new path segments to `RESOURCE_BY_SEGMENT` in `middleware/audit.js` if needed. On POST you can set `res.locals.auditResourceId = doc.id`.
6. Extend `seed/seedUsers.js` (or call `seedUsers()` from your seed) with lab results / meds.
7. Compute `LabResult.status` in a pre-validate hook (value < referenceMin → low, > referenceMax → high).

## For Person 5 (FHIR / Swagger / Docker)
- FHIR routes: `protect, restrictTo('patient','doctor'), audit('Patient',{patientParam:'id'}), checkPatientAccess` (it reads `req.params.id` or `req.query.patient`).
- Env for Docker: see `.env.example`; the app needs only `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `PORT`. Health check: `GET /health`.
- CI workflow exists in `.github/workflows/ci.yml`.

## Security checklist covered
bcrypt (cost 12) · JWT secret from env (fail-fast, ≥32 chars) · helmet · CORS allow-list · rate limiting (login/register 10 per 15 min, API 300) · Zod validation on every input (unknown fields stripped) · `express-mongo-sanitize` · body limit 10 kb · password never returned · generic login error + constant-time check for unknown emails · tokens die on password change / account disable · register always creates `patient` · admin can't change own role/status · global error handler never leaks internals.

## الأسئلة المتوقعة (الإجابات)
- **Hash مش encryption؟** الـ hash اتجاه واحد: ما فيش طريقة ترجّع الباسورد حتى لو الداتابيز اتسربت (bcrypt بطيء ومعاه salt)، والـ encryption ينفع فك التشفير ومفتاح واحد يكشف كل الباسوردات.
- **401 و 403؟** 401 = ما اتعرفتش (مفيش token أو غلط/منتهي). 403 = اتعرفت بس مش مسموح لك (دور غلط أو مريض مش بتاعك).
- **إزاي مريض ما يشوفش مريض تاني؟** الـ id بيتاخد من الـ token، وأي id في الـ URL مختلف عن بتاعه = 403، كله في `checkPatientAccess` واحد.
- **فايدة الـ Audit Log؟** مسؤولية وتتبع: مين فتح ملف مين وإمتا (وحتى المحاولات المرفوضة)، وده مطلوب في أي نظام طبي.
- **Middleware؟** دالة `(req,res,next)` بتشتغل بالترتيب قبل الـ controller؛ تقدر توقف الطلب بخطأ أو تكمّل بـ `next()`.


## Added: medical records, FHIR, Swagger, Docker
- **Entities:** `LabResult` (status computed in the model: `< referenceMin` low, `> referenceMax` high), `Medication`, `Appointment`, `Note`.
- **Patient** `/me/lab-results|medications|appointments|notes` (read), `PATCH /me/profile`, `POST/PATCH /me/appointments` (only with MY doctors; cancel only).
- **Doctor** `/patients/:id/{lab-results|medications|appointments|notes}` (CRUD for his patients only), `PATCH /patients/:id`, aggregated `/doctor/{lab-results|medications|appointments|notes}`.
- **Admin** `/admin/stats|patients|appointments` (counts / identities / schedule - never medical content), plus the existing users + audit log.
- **FHIR R4 (read only)** `/fhir/Patient/:id`, `/fhir/Observation?patient=`, `/fhir/MedicationRequest?patient=` (same ownership rules).
- **Swagger UI:** `/api-docs` (JSON at `/api-docs.json`).
- **Docker:** `docker compose up --build` here (API + Mongo) or from the repo root (API + Mongo + frontend). Seed: `docker compose --profile tools run --rm seed`.
- **Tests:** `npm test` (43 tests: auth, ownership on every entity, status computation, audit incl. denied attempts, FHIR).
