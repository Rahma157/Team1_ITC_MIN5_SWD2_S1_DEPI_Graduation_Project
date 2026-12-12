import { useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import DataState from "../../components/DataState.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useApi, useAction } from "../../hooks/useApi.js";
import { usePatientOptions } from "../../hooks/usePatientOptions.js";
import { api, qs } from "../../services/api.js";
import { combineDateTime, formatDate, formatTime } from "../../utils/format.js";
import { todayISO } from "../../utils/date.js";

const STATUS = { scheduled: ["مجدول", "Scheduled", "warning"], completed: ["مكتمل", "Completed", "success"], cancelled: ["ملغي", "Cancelled", "secondary"] };

function Appointments() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const { patients } = usePatientOptions();
  const { run, busy, error, setError } = useAction();

  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState(null);

  const { data, loading, error: loadError, reload } = useApi(() => api.get("/doctor/appointments" + qs({ limit: 100, sort: "date", status: filter })), [filter]);
  const appointments = data?.data.appointments ?? [];

  async function submit(e) {
    e.preventDefault();
    const ok = await run(() => api.post(`/patients/${form.patient}/appointments`, { date: combineDateTime(form.date, form.time), reason: form.reason || undefined }));
    if (ok) { setForm(null); reload(); }
  }
  const setStatus = async (a, status) => { if (await run(() => api.patch(`/patients/${a.patient}/appointments/${a.id}`, { status }))) reload(); };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div>
      <PageHeader title={isArabic ? "المواعيد" : "Appointments"} subtitle={isArabic ? "مواعيد مرضاك" : "Your patients' appointments"} />

      <div className="card-box p-3 p-md-4 mb-3">
        <div className="d-flex flex-column flex-md-row justify-content-between gap-3">
          <select className="form-select w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">{isArabic ? "كل المواعيد" : "All"}</option>
            {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v[isArabic ? 0 : 1]}</option>)}
          </select>
          <button className="btn btn-primary" onClick={() => { setError(""); setForm({ patient: patients[0]?.id || "", date: todayISO(), time: "10:00", reason: "" }); }}><i className="bi bi-plus-lg me-2" />{isArabic ? "حجز موعد" : "Book appointment"}</button>
        </div>
      </div>

      {form && (
        <form className="card-box p-3 p-md-4 mb-3" onSubmit={submit}>
          <h5 className="mb-3">{isArabic ? "موعد جديد" : "New appointment"}</h5>
          <div className="row g-3">
            <div className="col-md-6"><label className="form-label">{isArabic ? "المريض" : "Patient"}</label>
              <select className="form-select" value={form.patient} onChange={set("patient")} required>{patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
            <div className="col-md-3"><label className="form-label">{isArabic ? "التاريخ" : "Date"}</label><input type="date" className="form-control" value={form.date} onChange={set("date")} required /></div>
            <div className="col-md-3"><label className="form-label">{isArabic ? "الوقت" : "Time"}</label><input type="time" className="form-control" value={form.time} onChange={set("time")} required /></div>
            <div className="col-12"><label className="form-label">{isArabic ? "السبب" : "Reason"}</label><input className="form-control" value={form.reason} onChange={set("reason")} maxLength={300} /></div>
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
              <thead><tr><th>{isArabic ? "المريض" : "Patient"}</th><th>{isArabic ? "التاريخ" : "Date"}</th><th>{isArabic ? "الوقت" : "Time"}</th><th>{isArabic ? "السبب" : "Reason"}</th><th>{isArabic ? "الحالة" : "Status"}</th><th></th></tr></thead>
              <tbody>
                {appointments.map((a) => {
                  const st = STATUS[a.status];
                  return (
                    <tr key={a.id}>
                      <td>{a.patientInfo?.name}</td><td>{formatDate(a.date, lang)}</td><td>{formatTime(a.date, lang)}</td><td>{a.reason || "—"}</td>
                      <td><span className={`badge text-bg-${st[2]}`}>{st[isArabic ? 0 : 1]}</span></td>
                      <td className="text-end text-nowrap">
                        {a.status === "scheduled" && (
                          <>
                            <button className="btn btn-sm btn-outline-success me-2" onClick={() => setStatus(a, "completed")} disabled={busy}>{isArabic ? "تم" : "Complete"}</button>
                            <button className="btn btn-sm btn-outline-danger" onClick={() => setStatus(a, "cancelled")} disabled={busy}>{isArabic ? "إلغاء" : "Cancel"}</button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {appointments.length === 0 && <p className="text-center text-secondary py-4 mb-0">{isArabic ? "لا توجد مواعيد" : "No appointments"}</p>}
          </div>
        </DataState>
      </div>
    </div>
  );
}

export default Appointments;
