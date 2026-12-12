import { Link } from "react-router-dom";
import PageHeader from "../../components/PageHeader.jsx";
import DataState from "../../components/DataState.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useApi } from "../../hooks/useApi.js";
import { api } from "../../services/api.js";

function AdminHome() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const { data, loading, error, reload } = useApi(() => api.get("/admin/stats"), []);
  const s = data?.data.stats;

  const stats = [
    { title: isArabic ? "إجمالي المستخدمين" : "Total Users", number: s?.users ?? 0, icon: "bi-people", to: "/admin/users" },
    { title: isArabic ? "الأطباء" : "Doctors", number: s?.doctors ?? 0, icon: "bi-person-heart", to: "/admin/doctors" },
    { title: isArabic ? "المرضى" : "Patients", number: s?.patients ?? 0, icon: "bi-person", to: "/admin/patients" },
    { title: isArabic ? "المواعيد" : "Appointments", number: s?.appointments.total ?? 0, icon: "bi-calendar-check", to: "/admin/appointments" },
  ];
  const links = [
    { title: isArabic ? "إدارة المرضى" : "Manage Patients", path: "/admin/patients", icon: "bi-people" },
    { title: isArabic ? "إدارة الأطباء" : "Manage Doctors", path: "/admin/doctors", icon: "bi-person-heart" },
    { title: isArabic ? "المواعيد" : "Appointments", path: "/admin/appointments", icon: "bi-calendar3" },
    { title: isArabic ? "المستخدمون والأدوار" : "Users & Roles", path: "/admin/users", icon: "bi-shield-check" },
    { title: isArabic ? "سجل النشاط" : "Activity Log", path: "/admin/activity", icon: "bi-clock-history" },
  ];

  return (
    <div>
      <PageHeader title={isArabic ? "الرئيسية" : "Dashboard"} subtitle={isArabic ? "نظرة عامة على المنصة (أرقام فقط، بدون محتوى طبي)" : "Platform overview (counts only, no medical content)"} />
      <DataState loading={loading} error={error} onRetry={reload}>
        <div className="row g-3 mb-4">
          {stats.map((item) => (
            <div className="col-12 col-sm-6 col-xl-3" key={item.title}>
              <Link to={item.to} className="card-box p-3 h-100 d-block text-decoration-none text-reset stat-link">
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">{item.title}</span>
                  <i className={`bi ${item.icon} fs-4 text-primary`}></i>
                </div>
                <h3 className="mt-3 mb-0">{item.number}</h3>
              </Link>
            </div>
          ))}
        </div>
        <div className="row g-3">
          {links.map((item) => (
            <div className="col-12 col-sm-6 col-xl-4" key={item.path}>
              <Link to={item.path} className="card-box p-3 d-flex align-items-center gap-3 text-decoration-none h-100">
                <i className={`bi ${item.icon} fs-3 text-primary`}></i>
                <strong>{item.title}</strong>
              </Link>
            </div>
          ))}
        </div>
      </DataState>
    </div>
  );
}

export default AdminHome;
