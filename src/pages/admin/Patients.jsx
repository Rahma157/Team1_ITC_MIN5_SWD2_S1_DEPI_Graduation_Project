import { useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import DataState from "../../components/DataState.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useApi, useAction } from "../../hooks/useApi.js";
import { api, qs } from "../../services/api.js";

// Admin: patients (identity only) + linking doctors - this link is what gives a doctor access to the file.
function Patients() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null); // { id, name, doctors: [ids] }
  const { run, busy, error, setError } = useAction();
  const q = search.trim();

  const list = useApi(() => api.get("/admin/patients" + qs({ limit: 100, search: q })), [q]);
  const docs = useApi(() => api.get("/admin/users?role=doctor&isActive=true&limit=100"), []);
  const patients = list.data?.data.patients ?? [];
  const doctors = docs.data?.data.users ?? [];

  const toggle = (id) => setEditing((e) => ({ ...e, doctors: e.doctors.includes(id) ? e.doctors.filter((d) => d !== id) : [...e.doctors, id] }));
  async function save() {
    const ok = await run(() => api.patch(`/admin/patients/${editing.id}/doctors`, { doctors: editing.doctors }));
    if (ok) { setEditing(null); list.reload(); }
  }

  return (
    <div>
      <PageHeader title={isArabic ? "المرضى" : "Patients"} subtitle={isArabic ? "إدارة المرضى وربطهم بالأطباء (بدون بيانات طبية)" : "Manage patients and link them to doctors (no medical data)"} />

      {editing && (
        <div className="card-box p-3 p-md-4 mb-3">
          <h5 className="mb-3">{isArabic ? "أطباء المريض: " : "Doctors of "}{editing.name}</h5>
          <div className="row g-2 mb-3">
            {doctors.map((d) => (
              <div className="col-12 col-md-6" key={d.id}>
                <label className="form-check d-flex gap-2 align-items-center">
                  <input type="checkbox" className="form-check-input mt-0" checked={editing.doctors.includes(d.id)} onChange={() => toggle(d.id)} />
                  <span>{d.name} <small className="text-secondary">({d.email})</small></span>
                </label>
              </div>
            ))}
            {doctors.length === 0 && <p className="text-secondary mb-0">{isArabic ? "لا يوجد أطباء نشطون" : "No active doctors"}</p>}
          </div>
          {error && <p className="text-danger" role="alert">{error}</p>}
          <button className="btn btn-primary me-2" onClick={save} disabled={busy}>{isArabic ? "حفظ" : "Save"}</button>
          <button className="btn btn-outline-secondary" onClick={() => setEditing(null)}>{isArabic ? "إلغاء" : "Cancel"}</button>
        </div>
      )}

      <div className="card-box p-3 p-md-4">
        <div className="input-group mb-3" style={{ maxWidth: 340 }}>
          <span className="input-group-text"><i className="bi bi-search"></i></span>
          <input className="form-control" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={isArabic ? "ابحث هنا..." : "Search here..."} />
        </div>
        <DataState loading={list.loading} error={list.error} onRetry={list.reload}>
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead><tr><th>{isArabic ? "الاسم" : "Name"}</th><th>{isArabic ? "البريد" : "Email"}</th><th>{isArabic ? "الأطباء" : "Doctors"}</th><th>{isArabic ? "الحالة" : "Status"}</th><th></th></tr></thead>
              <tbody>
                {patients.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td><td>{p.email}</td>
                    <td>{p.doctorsInfo.map((d) => d.name).join(", ") || "—"}</td>
                    <td><span className={`badge text-bg-${p.isActive ? "success" : "secondary"}`}>{p.isActive ? (isArabic ? "نشط" : "Active") : (isArabic ? "غير نشط" : "Inactive")}</span></td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-outline-primary" onClick={() => { setError(""); setEditing({ id: p.id, name: p.name, doctors: p.doctors.map(String) }); }}>
                        <i className="bi bi-link-45deg me-1" />{isArabic ? "ربط الأطباء" : "Link doctors"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {patients.length === 0 && <p className="text-center text-secondary py-4 mb-0">{isArabic ? "لا توجد نتائج" : "No results found"}</p>}
          </div>
        </DataState>
      </div>
    </div>
  );
}

export default Patients;
