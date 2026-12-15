import { Link } from "react-router-dom";
import PageHeader from "../../components/PageHeader.jsx";
import DataState from "../../components/DataState.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useApi } from "../../hooks/useApi.js";
import { api } from "../../services/api.js";
import { formatTime } from "../../utils/format.js";
import doctorImage from "../../assets/images/doctors/doctor-profile.png";

function DoctorHome() {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const isArabic = lang === "ar";

  const { data, loading, error, reload } = useApi(async () => {
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const end = new Date(start.getTime() + 86400000);
    const [patients, today, upcoming, labs] = await Promise.all([
      api.get("/doctor/patients?limit=1"),
      api.get(`/doctor/appointments?sort=date&limit=50&from=${encodeURIComponent(start.toISOString())}&to=${encodeURIComponent(end.toISOString())}`),
      api.get(`/doctor/appointments?status=scheduled&limit=1&from=${encodeURIComponent(end.toISOString())}`),
      api.get("/doctor/lab-results?status=high&limit=1"),
    ]);
    return { patients: patients.pagination.total, today: today.data.appointments, upcoming: upcoming.pagination.total, highLabs: labs.pagination.total };
  }, []);

  const stats = [
    { title: isArabic ? "مواعيد اليوم" : "Today's Appointments", number: data?.today.length ?? 0, icon: "bi-calendar-check", to: "/doctor/appointments" },
    { title: isArabic ? "مواعيد قادمة" : "Upcoming Appointments", number: data?.upcoming ?? 0, icon: "bi-clock-history", to: "/doctor/appointments" },
    { title: isArabic ? "المرضى" : "Patients", number: data?.patients ?? 0, icon: "bi-people", to: "/doctor/patients" },
    { title: isArabic ? "تحاليل مرتفعة" : "High lab results", number: data?.highLabs ?? 0, icon: "bi-exclamation-triangle", to: "/doctor/lab-results" },
  ];

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between gap-3 mb-4">
        <div className="flex-grow-1">
          <PageHeader title={`${isArabic ? "أهلاً" : "Welcome"}, ${user?.name || ""}`} subtitle={isArabic ? "نظرة عامة على يومك" : "Your day at a glance"} />
        </div>
        <img
          src={doctorImage}
          alt="Doctor"
          style={{ width: "110px", height: "120px", objectFit: "contain", borderRadius: "16px", background: "#f1f5f9", padding: "5px", flexShrink: 0 }}
        />
      </div>

      <DataState loading={loading} error={error} onRetry={reload}>
        <div className="row g-3 mb-4">
          {stats.map((s) => (
            <div className="col-12 col-sm-6 col-xl-3" key={s.title}>
              <Link to={s.to} className="card-box p-3 h-100 d-block text-decoration-none text-reset stat-link">
                <div className="d-flex justify-content-between align-items-center"><span className="text-secondary">{s.title}</span><i className={`bi ${s.icon} fs-4 text-primary`}></i></div>
                <h3 className="mt-3 mb-0">{s.number}</h3>
              </Link>
            </div>
          ))}
        </div>

        <div className="card-box p-3 p-md-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">{isArabic ? "مواعيد اليوم" : "Today's schedule"}</h5>
            <Link to="/doctor/appointments" className="btn btn-sm btn-outline-primary">{isArabic ? "كل المواعيد" : "All appointments"}</Link>
          </div>
          {data?.today.length === 0 ? (
            <p className="text-secondary mb-0">{isArabic ? "لا توجد مواعيد اليوم" : "No appointments today"}</p>
          ) : (
            <ul className="list-group list-group-flush">
              {data?.today.map((a) => (
                <li className="list-group-item d-flex justify-content-between align-items-center px-0" key={a.id}>
                  <span><strong>{formatTime(a.date, lang)}</strong> — {a.patientInfo?.name} {a.reason && <small className="text-secondary">({a.reason})</small>}</span>
                  <span className="badge text-bg-secondary">{a.status}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DataState>
    </div>
  );
}

export default DoctorHome;