import { useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import DataState from "../../components/DataState.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useApi, useAction } from "../../hooks/useApi.js";
import { usePatientOptions } from "../../hooks/usePatientOptions.js";
import { api, qs } from "../../services/api.js";
import { formatDate } from "../../utils/format.js";

function ClinicalNotes() {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const isArabic = lang === "ar";
  const { patients } = usePatientOptions();
  const { run, busy, error, setError } = useAction();

  const [search, setSearch] = useState("");
  const [form, setForm] = useState(null); // { id?, patient, text }
  const q = search.trim();

  const { data, loading, error: loadError, reload } = useApi(() => api.get("/doctor/notes" + qs({ limit: 100, search: q })), [q]);
  const notes = data?.data.notes ?? [];

  async function submit(e) {
    e.preventDefault();
    const ok = await run(() =>
      form.id ? api.patch(`/patients/${form.patient}/notes/${form.id}`, { text: form.text }) : api.post(`/patients/${form.patient}/notes`, { text: form.text })
    );
    if (ok) { setForm(null); reload(); }
  }
  async function remove(note) {
    if (!window.confirm(isArabic ? "هل أنت متأكد من حذف هذه الملاحظة؟" : "Are you sure you want to delete this note?")) return;
    const ok = await run(() => api.delete(`/patients/${note.patient}/notes/${note.id}`));
    if (ok) reload();
  }

  return (
    <div>
      <PageHeader title={isArabic ? "الملاحظات الطبية" : "Clinical Notes"} subtitle={isArabic ? "ملاحظات مرضاك" : "Notes on your patients"} />

      <div className="card-box p-3 p-md-4 mb-3">
        <div className="d-flex flex-column flex-md-row justify-content-between gap-3">
          <div className="input-group" style={{ maxWidth: 360 }}>
            <span className="input-group-text"><i className="bi bi-search"></i></span>
            <input className="form-control" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={isArabic ? "ابحث في الملاحظات..." : "Search notes..."} />
          </div>
          <button className="btn btn-primary" onClick={() => { setError(""); setForm({ patient: patients[0]?.id || "", text: "" }); }}>
            <i className="bi bi-plus-lg me-2" />{isArabic ? "إضافة ملاحظة" : "Add note"}
          </button>
        </div>
      </div>

      {form && (
        <form className="card-box p-3 p-md-4 mb-3" onSubmit={submit}>
          <h5 className="mb-3">{form.id ? (isArabic ? "تعديل الملاحظة" : "Edit note") : (isArabic ? "ملاحظة جديدة" : "New note")}</h5>
          <label className="form-label">{isArabic ? "المريض" : "Patient"}</label>
          <select className="form-select mb-3" value={form.patient} disabled={Boolean(form.id)} onChange={(e) => setForm({ ...form, patient: e.target.value })} required>
            {patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <label className="form-label">{isArabic ? "الملاحظة" : "Note"}</label>
          <textarea className="form-control mb-3" rows={4} maxLength={2000} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} required />
          {error && <p className="text-danger" role="alert">{error}</p>}
          <button className="btn btn-primary me-2" disabled={busy || !form.patient}>{isArabic ? "حفظ" : "Save"}</button>
          <button type="button" className="btn btn-outline-secondary" onClick={() => setForm(null)}>{isArabic ? "إلغاء" : "Cancel"}</button>
        </form>
      )}

      <DataState loading={loading} error={loadError} onRetry={reload}>
        {!form && error && <p className="text-danger" role="alert">{error}</p>}
        {notes.length === 0 && <div className="card-box p-4 text-center text-secondary">{isArabic ? "لا توجد ملاحظات" : "No notes yet"}</div>}
        <div className="row g-3">
          {notes.map((note) => (
            <div className="col-12 col-lg-6" key={note.id}>
              <div className="card-box p-3 h-100">
                <div className="d-flex justify-content-between mb-2">
                  <strong>{note.patientInfo?.name}</strong>
                  <small className="text-secondary">{formatDate(note.createdAt, lang)}</small>
                </div>
                <p className="mb-3" style={{ whiteSpace: "pre-wrap" }}>{note.text}</p>
                <div className="d-flex justify-content-between align-items-center">
                  <small className="text-secondary">{note.doctorInfo?.name}</small>
                  {note.doctor === user.id && (
                    <div className="d-flex gap-2">
                      <button className="btn btn-sm btn-outline-primary" onClick={() => { setError(""); setForm({ id: note.id, patient: note.patient, text: note.text }); }}><i className="bi bi-pencil" /></button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => remove(note)}><i className="bi bi-trash" /></button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </DataState>
    </div>
  );
}

export default ClinicalNotes;
