import { useEffect, useState } from "react";
import DataState from "./DataState.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { useApi, useAction } from "../hooks/useApi.js";
import { api } from "../services/api.js";

// My own account: GET / PATCH /auth/me. Email and role are read-only (the server ignores them anyway).
function AccountForm({ withSpecialty = false }) {
  const { user, login } = useAuth();
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const { data, loading, error: loadError, reload } = useApi(() => api.get("/auth/me"), []);
  const [form, setForm] = useState({ name: "", phone: "", specialty: "" });
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const { run, busy, error, setError } = useAction();
  const me = data?.data.user;

  useEffect(() => { if (me) setForm({ name: me.name || "", phone: me.phone || "", specialty: me.specialty || "" }); }, [me]);
  const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setSaved(false); };

  async function save(e) {
    e.preventDefault();
    const body = { name: form.name, phone: form.phone || undefined };
    if (withSpecialty && form.specialty) body.specialty = form.specialty;
    const res = await run(() => api.patch("/auth/me", body));
    if (res) {
      login({ ...user, name: res.data.user.name }, localStorage.getItem("token")); // keep the header name in sync
      setEditing(false); setSaved(true); reload();
    }
  }
  const cancel = () => { setEditing(false); setError(""); if (me) setForm({ name: me.name || "", phone: me.phone || "", specialty: me.specialty || "" }); };

  return (
    <DataState loading={loading} error={loadError} onRetry={reload}>
      <form className="card-box p-3 p-md-4 mb-4" onSubmit={save}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="mb-0">{ar ? "المعلومات الشخصية" : "Personal information"}</h5>
          {!editing && <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setEditing(true)}><i className="bi bi-pencil me-1" />{ar ? "تعديل" : "Edit"}</button>}
        </div>
        <div className="row g-3">
          <div className="col-md-6"><label className="form-label">{ar ? "الاسم" : "Name"}</label><input className="form-control" value={form.name} onChange={set("name")} readOnly={!editing} minLength={2} required /></div>
          <div className="col-md-6"><label className="form-label">{ar ? "البريد الإلكتروني" : "Email"}</label><input className="form-control" value={me?.email || ""} readOnly dir="ltr" /></div>
          <div className="col-md-6"><label className="form-label">{ar ? "رقم الهاتف" : "Phone"}</label><input className="form-control" value={form.phone} onChange={set("phone")} readOnly={!editing} maxLength={30} dir="ltr" /></div>
          {withSpecialty && <div className="col-md-6"><label className="form-label">{ar ? "التخصص" : "Specialty"}</label><input className="form-control" value={form.specialty} onChange={set("specialty")} readOnly={!editing} maxLength={80} /></div>}
        </div>
        {error && <p className="text-danger mt-3 mb-0" role="alert">{error}</p>}
        {saved && <p className="text-success mt-3 mb-0" role="status">{ar ? "تم حفظ التعديلات بنجاح." : "Profile updated successfully."}</p>}
        {editing && (
          <div className="mt-3">
            <button className="btn btn-primary me-2" disabled={busy}>{ar ? "حفظ" : "Save"}</button>
            <button type="button" className="btn btn-outline-secondary" onClick={cancel}>{ar ? "إلغاء" : "Cancel"}</button>
          </div>
        )}
      </form>
    </DataState>
  );
}

export default AccountForm;
