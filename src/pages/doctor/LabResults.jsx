import { useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import DataState from "../../components/DataState.jsx";
import LabBadge from "../../components/LabBadge.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useApi, useAction } from "../../hooks/useApi.js";
import { usePatientOptions } from "../../hooks/usePatientOptions.js";
import { api, qs } from "../../services/api.js";
import { formatDate, formatValue } from "../../utils/format.js";
import { todayISO } from "../../utils/date.js";

const blank = (patient = "") => ({ patient, testName: "", value: "", unit: "", referenceMin: "", referenceMax: "", date: todayISO() });

// The doctor enters the value + reference range; the BACKEND computes the status (low / normal / high).
function LabResults() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const { patients } = usePatientOptions();
  const { run, busy, error, setError } = useAction();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [form, setForm] = useState(null); // { id?, ...fields }
  const q = search.trim();

  const { data, loading, error: loadError, reload } = useApi(() => api.get("/doctor/lab-results" + qs({ limit: 100, search: q, status })), [q, status]);
  const results = data?.data.labResults ?? [];
  const abnormal = results.filter((r) => r.status !== "normal").length;

  async function submit(e) {
    e.preventDefault();
    const { id, patient, ...body } = form;
    const payload = { ...body, value: Number(body.value), referenceMin: Number(body.referenceMin), referenceMax: Number(body.referenceMax), date: new Date(body.date + "T09:00:00").toISOString() };
    const ok = await run(() => (id ? api.patch(`/patients/${patient}/lab-results/${id}`, payload) : api.post(`/patients/${patient}/lab-results`, payload)));
    if (ok) { setForm(null); reload(); }
  }
  async function remove(r) {
    if (!window.confirm(isArabic ? "هل أنت متأكد من حذف نتيجة التحليل؟" : "Are you sure you want to delete this lab result?")) return;
    if (await run(() => api.delete(`/patients/${r.patient}/lab-results/${r.id}`))) reload();
  }
  const edit = (r) => { setError(""); setForm({ id: r.id, patient: r.patient, testName: r.testName, value: r.value, unit: r.unit || "", referenceMin: r.referenceMin, referenceMax: r.referenceMax, date: r.date.slice(0, 10) }); };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div>
      <PageHeader title={isArabic ? "نتائج التحاليل" : "Lab Results"} subtitle={isArabic ? "تحاليل مرضاك" : "Your patients' lab tests"} />

      <div className="row g-3 mb-3">
        <div className="col-6 col-md-3"><div className="card-box p-3"><span className="text-secondary">{isArabic ? "إجمالي النتائج" : "Total"}</span><h3 className="mb-0 mt-2">{data?.pagination.total ?? 0}</h3></div></div>
        <div className="col-6 col-md-3"><div className="card-box p-3"><span className="text-secondary">{isArabic ? "غير طبيعية (في هذه الصفحة)" : "Abnormal (shown)"}</span><h3 className="mb-0 mt-2">{abnormal}</h3></div></div>
      </div>

      <div className="card-box p-3 p-md-4 mb-3">
        <div className="d-flex flex-column flex-md-row justify-content-between gap-3">
          <div className="d-flex gap-2 flex-wrap">
            <div className="input-group" style={{ maxWidth: 300 }}>
              <span className="input-group-text"><i className="bi bi-search"></i></span>
              <input className="form-control" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={isArabic ? "ابحث باسم التحليل..." : "Search test..."} />
            </div>
            <select className="form-select w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">{isArabic ? "كل النتائج" : "All results"}</option>
              <option value="normal">{isArabic ? "طبيعي" : "Normal"}</option>
              <option value="high">{isArabic ? "مرتفع" : "High"}</option>
              <option value="low">{isArabic ? "منخفض" : "Low"}</option>
            </select>
          </div>
          <button className="btn btn-primary" onClick={() => { setError(""); setForm(blank(patients[0]?.id)); }}><i className="bi bi-plus-lg me-2" />{isArabic ? "إضافة تحليل" : "Add result"}</button>
        </div>
      </div>

      {form && (
        <form className="card-box p-3 p-md-4 mb-3" onSubmit={submit}>
          <h5 className="mb-3">{form.id ? (isArabic ? "تعديل التحليل" : "Edit result") : (isArabic ? "نتيجة جديدة" : "New result")}</h5>
          <div className="row g-3">
            <div className="col-md-6"><label className="form-label">{isArabic ? "المريض" : "Patient"}</label>
              <select className="form-select" value={form.patient} disabled={Boolean(form.id)} onChange={set("patient")} required>{patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
            <div className="col-md-6"><label className="form-label">{isArabic ? "اسم التحليل" : "Test name"}</label><input className="form-control" value={form.testName} onChange={set("testName")} maxLength={120} required /></div>
            <div className="col-md-3"><label className="form-label">{isArabic ? "القيمة" : "Value"}</label><input type="number" step="any" className="form-control" value={form.value} onChange={set("value")} required /></div>
            <div className="col-md-3"><label className="form-label">{isArabic ? "الوحدة" : "Unit"}</label><input className="form-control" value={form.unit} onChange={set("unit")} placeholder="g/dL" maxLength={30} /></div>
            <div className="col-md-3"><label className="form-label">{isArabic ? "أقل قيمة طبيعية" : "Reference min"}</label><input type="number" step="any" className="form-control" value={form.referenceMin} onChange={set("referenceMin")} required /></div>
            <div className="col-md-3"><label className="form-label">{isArabic ? "أعلى قيمة طبيعية" : "Reference max"}</label><input type="number" step="any" className="form-control" value={form.referenceMax} onChange={set("referenceMax")} required /></div>
            <div className="col-md-3"><label className="form-label">{isArabic ? "التاريخ" : "Date"}</label><input type="date" className="form-control" value={form.date} onChange={set("date")} required /></div>
          </div>
          <p className="text-secondary small mt-3 mb-0">{isArabic ? "الحالة (طبيعي / مرتفع / منخفض) تُحسب تلقائيًا من السيرفر." : "The status (normal / high / low) is calculated automatically by the server."}</p>
          {error && <p className="text-danger mt-2 mb-0" role="alert">{error}</p>}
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
              <thead><tr><th>{isArabic ? "المريض" : "Patient"}</th><th>{isArabic ? "التحليل" : "Test"}</th><th>{isArabic ? "القيمة" : "Value"}</th><th>{isArabic ? "المدى الطبيعي" : "Range"}</th><th>{isArabic ? "الحالة" : "Status"}</th><th>{isArabic ? "التاريخ" : "Date"}</th><th></th></tr></thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id}>
                    <td>{r.patientInfo?.name}</td><td>{r.testName}</td>
                    <td dir="ltr" className="text-start">{formatValue(r.value, r.unit)}</td>
                    <td dir="ltr" className="text-start">{r.referenceMin} - {r.referenceMax}</td>
                    <td><LabBadge status={r.status} /></td><td>{formatDate(r.date, lang)}</td>
                    <td className="text-end text-nowrap">
                      <button className="btn btn-sm btn-outline-primary me-2" onClick={() => edit(r)}><i className="bi bi-pencil" /></button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => remove(r)}><i className="bi bi-trash" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {results.length === 0 && <p className="text-center text-secondary py-4 mb-0">{isArabic ? "لا توجد نتائج" : "No results"}</p>}
          </div>
        </DataState>
      </div>
    </div>
  );
}

export default LabResults;
