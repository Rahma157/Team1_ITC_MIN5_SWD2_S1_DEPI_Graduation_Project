import { useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/PageHeader.jsx";
import DataState from "../../components/DataState.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useApi } from "../../hooks/useApi.js";
import { api, qs } from "../../services/api.js";
import { ageFrom } from "../../utils/format.js";

function Patients() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const [search, setSearch] = useState("");
  const q = search.trim();

  const { data, loading, error, reload } = useApi(() => api.get("/doctor/patients" + qs({ limit: 100, search: q })), [q]);
  const patients = data?.data.patients ?? [];

  return (
    <div>
      <PageHeader title={isArabic ? "المرضى" : "Patients"} subtitle={isArabic ? "قائمة مرضاك" : "Your patients"} />

      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6">
          <div className="card-box p-3"><span className="text-secondary">{isArabic ? "إجمالي المرضى" : "Total patients"}</span><h3 className="mb-0 mt-2">{data?.pagination.total ?? 0}</h3></div>
        </div>
      </div>

      <div className="card-box p-3 p-md-4">
        <div className="input-group mb-3" style={{ maxWidth: 360 }}>
          <span className="input-group-text"><i className="bi bi-search"></i></span>
          <input className="form-control" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={isArabic ? "ابحث بالاسم أو البريد..." : "Search by name or email..."} />
        </div>

        <DataState loading={loading} error={error} onRetry={reload}>
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead><tr><th>{isArabic ? "الاسم" : "Name"}</th><th>{isArabic ? "البريد" : "Email"}</th><th>{isArabic ? "العمر" : "Age"}</th><th>{isArabic ? "فصيلة الدم" : "Blood"}</th><th>{isArabic ? "الهاتف" : "Phone"}</th></tr></thead>
              <tbody>
                {patients.map((p) => (
                  <tr key={p.id}>
                    <td><Link to={`/doctor/patients/${p.id}`} className="fw-semibold text-decoration-none">{p.name}</Link></td>
                    <td>{p.email}</td>
                    <td>{ageFrom(p.dateOfBirth) ?? "—"}</td>
                    <td>{p.bloodType || "—"}</td>
                    <td dir="ltr" className="text-start">{p.phone || "—"}</td>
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
