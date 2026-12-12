import { useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import DataState from "../../components/DataState.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useApi, useAction } from "../../hooks/useApi.js";
import { api, qs } from "../../services/api.js";

const ROLES = { patient: ["مريض", "Patient"], doctor: ["طبيب", "Doctor"], admin: ["مدير النظام", "System Admin"] };

// Shared by "Doctors" (role fixed = doctor) and "Users & Roles" (all roles).
function UserTable({ fixedRole, title, subtitle }) {
  const { lang } = useLanguage();
  const { user: me } = useAuth();
  const isArabic = lang === "ar";
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [form, setForm] = useState(null);
  const { run, busy, error, setError } = useAction();
  const q = search.trim();
  const effectiveRole = fixedRole || role;

  const { data, loading, error: loadError, reload } = useApi(() => api.get("/admin/users" + qs({ limit: 100, search: q, role: effectiveRole })), [q, effectiveRole]);
  const users = data?.data.users ?? [];
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function create(e) {
    e.preventDefault();
    if (await run(() => api.post("/admin/users", form))) { setForm(null); reload(); }
  }
  const patch = async (u, body) => { if (await run(() => api.patch(`/admin/users/${u.id}`, body))) reload(); };

  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} />

      <div className="card-box p-3 p-md-4 mb-3">
        <div className="d-flex flex-column flex-md-row justify-content-between gap-3">
          <div className="d-flex gap-2 flex-wrap">
            <div className="input-group" style={{ maxWidth: 300 }}>
              <span className="input-group-text"><i className="bi bi-search"></i></span>
              <input className="form-control" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={isArabic ? "ابحث هنا..." : "Search here..."} />
            </div>
            {!fixedRole && (
              <select className="form-select w-auto" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="all">{isArabic ? "كل الأدوار" : "All roles"}</option>
                {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v[isArabic ? 0 : 1]}</option>)}
              </select>
            )}
          </div>
          <button className="btn btn-primary" onClick={() => { setError(""); setForm({ name: "", email: "", password: "", role: fixedRole || "doctor" }); }}>
            <i className="bi bi-plus-lg me-2" />{fixedRole ? (isArabic ? "إضافة طبيب" : "Add doctor") : (isArabic ? "إضافة مستخدم" : "Add user")}
          </button>
        </div>
      </div>

      {form && (
        <form className="card-box p-3 p-md-4 mb-3" onSubmit={create}>
          <div className="row g-3">
            <div className="col-md-6"><label className="form-label">{isArabic ? "الاسم" : "Name"}</label><input className="form-control" value={form.name} onChange={set("name")} required /></div>
            <div className="col-md-6"><label className="form-label">{isArabic ? "البريد الإلكتروني" : "Email"}</label><input type="email" className="form-control" value={form.email} onChange={set("email")} required /></div>
            <div className="col-md-6"><label className="form-label">{isArabic ? "كلمة المرور" : "Password"}</label><input type="password" className="form-control" value={form.password} onChange={set("password")} minLength={8} required /></div>
            {!fixedRole && (
              <div className="col-md-6"><label className="form-label">{isArabic ? "الدور" : "Role"}</label>
                <select className="form-select" value={form.role} onChange={set("role")}><option value="doctor">{ROLES.doctor[isArabic ? 0 : 1]}</option><option value="admin">{ROLES.admin[isArabic ? 0 : 1]}</option></select></div>
            )}
          </div>
          {error && <p className="text-danger mt-3 mb-0" role="alert">{error}</p>}
          <div className="mt-3">
            <button className="btn btn-primary me-2" disabled={busy}>{isArabic ? "إنشاء" : "Create"}</button>
            <button type="button" className="btn btn-outline-secondary" onClick={() => setForm(null)}>{isArabic ? "إلغاء" : "Cancel"}</button>
          </div>
        </form>
      )}

      <div className="card-box p-3 p-md-4">
        <DataState loading={loading} error={loadError} onRetry={reload}>
          {!form && error && <p className="text-danger" role="alert">{error}</p>}
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead><tr><th>{isArabic ? "المستخدم" : "User"}</th><th>{isArabic ? "البريد" : "Email"}</th><th>{isArabic ? "الدور" : "Role"}</th><th>{isArabic ? "الحالة" : "Status"}</th><th></th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}</td><td>{u.email}</td>
                    <td>
                      {u.id === me.id || u.role === "patient" ? ROLES[u.role][isArabic ? 0 : 1] : (
                        <select className="form-select form-select-sm w-auto" value={u.role} disabled={busy} onChange={(e) => patch(u, { role: e.target.value })}>
                          <option value="doctor">{ROLES.doctor[isArabic ? 0 : 1]}</option><option value="admin">{ROLES.admin[isArabic ? 0 : 1]}</option>
                        </select>
                      )}
                    </td>
                    <td><span className={`badge text-bg-${u.isActive ? "success" : "secondary"}`}>{u.isActive ? (isArabic ? "نشط" : "Active") : (isArabic ? "غير نشط" : "Inactive")}</span></td>
                    <td className="text-end">
                      {u.id !== me.id && (
                        <button className={`btn btn-sm ${u.isActive ? "btn-outline-danger" : "btn-outline-success"}`} disabled={busy} onClick={() => patch(u, { isActive: !u.isActive })}>
                          {u.isActive ? (isArabic ? "تعطيل" : "Disable") : (isArabic ? "تفعيل" : "Enable")}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && <p className="text-center text-secondary py-4 mb-0">{isArabic ? "لا توجد نتائج" : "No results found"}</p>}
          </div>
        </DataState>
      </div>
    </div>
  );
}

export default UserTable;
