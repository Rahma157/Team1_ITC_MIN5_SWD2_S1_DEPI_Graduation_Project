import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import PageHeader from "../../components/PageHeader.jsx";
import DataState from "../../components/DataState.jsx";
import LabBadge from "../../components/LabBadge.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useApi, useAction } from "../../hooks/useApi.js";
import { api } from "../../services/api.js";
import { ageFrom, formatDate, formatDateTime, formatValue } from "../../utils/format.js";

const list = (path) => api.get(path + "?limit=100").then((r) => Object.values(r.data)[0]);

function PatientDetails() {
  const { id } = useParams();
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const [tab, setTab] = useState("overview");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ allergies: "", chronicConditions: "", medicalHistory: "" });
  const { run, busy, error } = useAction();

  const file = useApi(() => api.get(`/patients/${id}`), [id]);
  const labs = useApi(() => list(`/patients/${id}/lab-results`), [id]);
  const meds = useApi(() => list(`/patients/${id}/medications`), [id]);
  const notes = useApi(() => list(`/patients/${id}/notes`), [id]);
  const appts = useApi(() => list(`/patients/${id}/appointments`), [id]);

  const patient = file.data?.data.patient;
  const back = (
    <div className="mb-3">
      <Link to="/doctor/patients" className="btn btn-light border">
        <i className={`bi ${isArabic ? "bi-arrow-right" : "bi-arrow-left"} me-2`}></i>
        {isArabic ? "العودة إلى المرضى" : "Back to Patients"}
      </Link>
    </div>
  );

  // 403 = not one of my patients (the API never says whether the id exists)
  if (file.error?.status === 403) {
    return (
      <div>
        <PageHeader title={isArabic ? "تفاصيل المريض" : "Patient Details"} subtitle={isArabic ? "غير مسموح" : "Not allowed"} />
        {back}
        <div className="card-box p-4 text-center text-secondary">{isArabic ? "هذا المريض ليس ضمن مرضاك." : "This patient is not one of your patients."}</div>
      </div>
    );
  }

  const startEdit = () => {
    setForm({
      allergies: (patient.allergies || []).join(", "),
      chronicConditions: (patient.chronicConditions || []).join(", "),
      medicalHistory: patient.medicalHistory || "",
    });
    setEditing(true);
  };
  const split = (s) => s.split(",").map((x) => x.trim()).filter(Boolean);
  async function save() {
    const ok = await run(() => api.patch(`/patients/${id}`, { allergies: split(form.allergies), chronicConditions: split(form.chronicConditions), medicalHistory: form.medicalHistory }));
    if (ok) { setEditing(false); file.reload(); }
  }

  const tabs = [
    ["overview", isArabic ? "نظرة عامة" : "Overview", "bi-grid"],
    ["labs", isArabic ? "التحاليل" : "Lab results", "bi-beaker"],
    ["meds", isArabic ? "الأدوية" : "Medications", "bi-capsule"],
    ["notes", isArabic ? "الملاحظات" : "Notes", "bi-clipboard2-pulse"],
    ["visits", isArabic ? "الزيارات" : "Visits", "bi-calendar-check"],
  ];

  return (
    <div>
      <PageHeader title={patient?.name || (isArabic ? "تفاصيل المريض" : "Patient Details")} subtitle={patient?.email || ""} />
      {back}
      <DataState loading={file.loading} error={file.error} onRetry={file.reload}>
        {patient && (
          <>
            <ul className="nav nav-pills gap-2 mb-3">
              {tabs.map(([key, label, icon]) => (
                <li className="nav-item" key={key}>
                  <button className={`nav-link ${tab === key ? "active" : ""}`} onClick={() => setTab(key)}><i className={`bi ${icon} me-2`} />{label}</button>
                </li>
              ))}
            </ul>

            {tab === "overview" && (
              <div className="row g-3">
                <div className="col-12 col-lg-5">
                  <div className="card-box p-4 h-100">
                    <h5 className="mb-3">{isArabic ? "البيانات الأساسية" : "Basic information"}</h5>
                    <dl className="row mb-0">
                      <Field label={isArabic ? "العمر" : "Age"} value={ageFrom(patient.dateOfBirth)} />
                      <Field label={isArabic ? "النوع" : "Gender"} value={patient.gender && (patient.gender === "male" ? (isArabic ? "ذكر" : "Male") : (isArabic ? "أنثى" : "Female"))} />
                      <Field label={isArabic ? "فصيلة الدم" : "Blood type"} value={patient.bloodType} />
                      <Field label={isArabic ? "الهاتف" : "Phone"} value={patient.phone} ltr />
                      <Field label={isArabic ? "العنوان" : "Address"} value={patient.address} />
                      <Field label={isArabic ? "الطول" : "Height"} value={patient.height && `${patient.height} cm`} />
                      <Field label={isArabic ? "الوزن" : "Weight"} value={patient.weight && `${patient.weight} kg`} />
                    </dl>
                  </div>
                </div>
                <div className="col-12 col-lg-7">
                  <div className="card-box p-4 h-100">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h5 className="mb-0">{isArabic ? "الملخص الطبي" : "Clinical summary"}</h5>
                      {!editing && <button className="btn btn-sm btn-outline-primary" onClick={startEdit}><i className="bi bi-pencil me-1" />{isArabic ? "تعديل" : "Edit"}</button>}
                    </div>
                    {editing ? (
                      <>
                        <label className="form-label">{isArabic ? "الحساسية (مفصولة بفواصل)" : "Allergies (comma separated)"}</label>
                        <input className="form-control mb-3" value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} />
                        <label className="form-label">{isArabic ? "الأمراض المزمنة (مفصولة بفواصل)" : "Chronic conditions (comma separated)"}</label>
                        <input className="form-control mb-3" value={form.chronicConditions} onChange={(e) => setForm({ ...form, chronicConditions: e.target.value })} />
                        <label className="form-label">{isArabic ? "التاريخ المرضي" : "Medical history"}</label>
                        <textarea className="form-control mb-3" rows={4} maxLength={2000} value={form.medicalHistory} onChange={(e) => setForm({ ...form, medicalHistory: e.target.value })} />
                        {error && <p className="text-danger" role="alert">{error}</p>}
                        <button className="btn btn-primary me-2" onClick={save} disabled={busy}>{isArabic ? "حفظ" : "Save"}</button>
                        <button className="btn btn-outline-secondary" onClick={() => setEditing(false)}>{isArabic ? "إلغاء" : "Cancel"}</button>
                      </>
                    ) : (
                      <dl className="row mb-0">
                        <Field label={isArabic ? "الحساسية" : "Allergies"} value={(patient.allergies || []).join(", ") || (isArabic ? "لا يوجد" : "None")} />
                        <Field label={isArabic ? "الأمراض المزمنة" : "Chronic conditions"} value={(patient.chronicConditions || []).join(", ") || (isArabic ? "لا يوجد" : "None")} />
                        <Field label={isArabic ? "التاريخ المرضي" : "Medical history"} value={patient.medicalHistory || "—"} />
                      </dl>
                    )}
                  </div>
                </div>
              </div>
            )}

            {tab === "labs" && (
              <Table state={labs} empty={isArabic ? "لا توجد تحاليل" : "No lab results"} head={[isArabic ? "التحليل" : "Test", isArabic ? "القيمة" : "Value", isArabic ? "المدى" : "Range", isArabic ? "الحالة" : "Status", isArabic ? "التاريخ" : "Date"]}
                rows={(labs.data || []).map((l) => [l.testName, <span dir="ltr">{formatValue(l.value, l.unit)}</span>, <span dir="ltr">{l.referenceMin} - {l.referenceMax}</span>, <LabBadge status={l.status} />, formatDate(l.date, lang)])} />
            )}
            {tab === "meds" && (
              <Table state={meds} empty={isArabic ? "لا توجد أدوية" : "No medications"} head={[isArabic ? "الدواء" : "Medication", isArabic ? "الجرعة" : "Dose", isArabic ? "التكرار" : "Frequency", isArabic ? "الحالة" : "Status", isArabic ? "البداية" : "Start"]}
                rows={(meds.data || []).map((m) => [m.name, m.dose, m.frequency, <span className={`badge text-bg-${m.isActive ? "success" : "secondary"}`}>{m.isActive ? (isArabic ? "مستمر" : "Active") : (isArabic ? "متوقف" : "Stopped")}</span>, formatDate(m.startDate, lang)])} />
            )}
            {tab === "notes" && (
              <Table state={notes} empty={isArabic ? "لا توجد ملاحظات" : "No notes"} head={[isArabic ? "الملاحظة" : "Note", isArabic ? "الطبيب" : "Doctor", isArabic ? "التاريخ" : "Date"]}
                rows={(notes.data || []).map((n) => [n.text, n.doctorInfo?.name, formatDate(n.createdAt, lang)])} />
            )}
            {tab === "visits" && (
              <Table state={appts} empty={isArabic ? "لا توجد مواعيد" : "No appointments"} head={[isArabic ? "الموعد" : "Date & time", isArabic ? "السبب" : "Reason", isArabic ? "الحالة" : "Status"]}
                rows={(appts.data || []).map((a) => [formatDateTime(a.date, lang), a.reason || "—", a.status])} />
            )}
          </>
        )}
      </DataState>
    </div>
  );
}

const Field = ({ label, value, ltr }) => (
  <>
    <dt className="col-sm-4 text-secondary fw-normal">{label}</dt>
    <dd className="col-sm-8" dir={ltr ? "ltr" : undefined}>{value ?? "—"}</dd>
  </>
);

function Table({ state, head, rows, empty }) {
  return (
    <div className="card-box p-3 p-md-4">
      <DataState loading={state.loading} error={state.error} onRetry={state.reload}>
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
          </table>
          {rows.length === 0 && <p className="text-center text-secondary py-4 mb-0">{empty}</p>}
        </div>
      </DataState>
    </div>
  );
}

export default PatientDetails;
