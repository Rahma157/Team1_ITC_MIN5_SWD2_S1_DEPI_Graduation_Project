import { useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import DataState from "../../components/DataState.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useApi, useAction } from "../../hooks/useApi.js";
import { usePatientOptions } from "../../hooks/usePatientOptions.js";
import { api, qs } from "../../services/api.js";
import { formatDate } from "../../utils/format.js";
import { todayISO } from "../../utils/date.js";

const blank = (patient = "") => ({ patient, name: "", dose: "", frequency: "", startDate: todayISO() });

function Prescriptions() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const { patients } = usePatientOptions();
  const { run, busy, error, setError } = useAction();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [form, setForm] = useState(null);
  const q = search.trim();

  const { data, loading, error: loadError, reload } = useApi(
    () => api.get("/doctor/medications" + qs({ limit: 100, search: q, isActive: status === "all" ? "" : status === "active" ? "true" : "false" })), [q, status]);
  const meds = data?.data.medications ?? [];

  async function submit(e) {
    e.preventDefault();
    const { patient, ...body } = form;
    const ok = await run(() => api.post(`/patients/${patient}/medications`, body));
    if (ok) { setForm(null); reload(); }
  }
  const toggle = async (m) => { if (await run(() => api.patch(`/patients/${m.patient}/medications/${m.id}`, { isActive: !m.isActive }))) reload(); };
  async function remove(m) {
    if (!window.confirm(isArabic ? "هل أنت متأكد من حذف هذه الوصفة؟" : "Are you sure you want to delete this prescription?")) return;
    if (await run(() => api.delete(`/patients/${m.patient}/medications/${m.id}`))) reload();
  }
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div>
      <PageHeader title={isArabic ? "الوصفات الطبية" : "Prescriptions"} subtitle={isArabic ? "الأدوية التي وصفتها لمرضاك" : "Medications you prescribed"} />

      <div className="card-box p-3 p-md-4 mb-3">
        <div className="d-flex flex-column flex-md-row justify-content-between gap-3">
          <div className="d-flex gap-2 flex-wrap">
            <div className="input-group" style={{ maxWidth: 300 }}>
              <span className="input-group-text"><i className="bi bi-search"></i></span>
              <input className="form-control" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={isArabic ? "ابحث باسم الدواء..." : "Search medication..."} />
            </div>
            <select className="form-select w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">{isArabic ? "الكل" : "All"}</option>
              <option value="active">{isArabic ? "مستمر" : "Active"}</option>
              <option value="stopped">{isArabic ? "متوقف" : "Stopped"}</option>
            </select>
          </div>
          <button className="btn btn-primary" onClick={() => { setError(""); setForm(blank(patients[0]?.id)); }}><i className="bi bi-plus-lg me-2" />{isArabic ? "وصف دواء" : "Prescribe"}</button>
        </div>
      </div>

      {form && (
        <form className="card-box p-3 p-md-4 mb-3" onSubmit={submit}>
          <h5 className="mb-3">{isArabic ? "وصفة جديدة" : "New prescription"}</h5>
          <div className="row g-3">
            <div className="col-md-6"><label className="form-label">{isArabic ? "المريض" : "Patient"}</label>
              <select className="form-select" value={form.patient} onChange={set("patient")} required>{patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
            <div className="col-md-6"><label className="form-label">{isArabic ? "اسم الدواء" : "Medication"}</label><input className="form-control" value={form.name} onChange={set("name")} maxLength={120} required /></div>
            <div className="col-md-4"><label className="form-label">{isArabic ? "الجرعة" : "Dose"}</label><input className="form-control" value={form.dose} onChange={set("dose")} placeholder="500 mg" maxLength={60} required /></div>
            <div className="col-md-4"><label className="form-label">{isArabic ? "التكرار" : "Frequency"}</label><input className="form-control" value={form.frequency} onChange={set("frequency")} placeholder="Twice daily" maxLength={80} required /></div>
            <div className="col-md-4"><label className="form-label">{isArabic ? "تاريخ البداية" : "Start date"}</label><input type="date" className="form-control" value={form.startDate} onChange={set("startDate")} /></div>
          </div>
          {error && <p className="text-danger mt-3 mb-0" role="alert">{error}</p>}
          <div className="mt-3">
            <button className="btn btn-primary me-2" disabled={busy || !form.patient}>{isArabic ? "حفظ" : "Save"}</button>
            <button type="button" className="btn btn-outline-secondary" onClick={() => setForm(null)}>{isArabic ? "إلغاء" : "Cancel"}</button>
          </div>
        </form>
      )}

      <div className="card-box p-3 p-md-4">
        <DataState loading={loading} error={loadError} onRetry={reload}>
          {!form && error && <p className="text-danger" role="alert">{error}</p>}
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead><tr><th>{isArabic ? "المريض" : "Patient"}</th><th>{isArabic ? "الدواء" : "Medication"}</th><th>{isArabic ? "الجرعة" : "Dose"}</th><th>{isArabic ? "التكرار" : "Frequency"}</th><th>{isArabic ? "البداية" : "Start"}</th><th>{isArabic ? "الحالة" : "Status"}</th><th></th></tr></thead>
              <tbody>
                {meds.map((m) => (
                  <tr key={m.id}>
                    <td>{m.patientInfo?.name}</td><td>{m.name}</td><td>{m.dose}</td><td>{m.frequency}</td><td>{formatDate(m.startDate, lang)}</td>
                    <td><span className={`badge text-bg-${m.isActive ? "success" : "secondary"}`}>{m.isActive ? (isArabic ? "مستمر" : "Active") : (isArabic ? "متوقف" : "Stopped")}</span></td>
                    <td className="text-end text-nowrap">
                      <button className="btn btn-sm btn-outline-primary me-2" onClick={() => toggle(m)} disabled={busy}>{m.isActive ? (isArabic ? "إيقاف" : "Stop") : (isArabic ? "تفعيل" : "Activate")}</button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => remove(m)}><i className="bi bi-trash" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {meds.length === 0 && <p className="text-center text-secondary py-4 mb-0">{isArabic ? "لا توجد وصفات" : "No prescriptions"}</p>}
          </div>
        </DataState>
      </div>
    </div>
  );
}

export default Prescriptions;
