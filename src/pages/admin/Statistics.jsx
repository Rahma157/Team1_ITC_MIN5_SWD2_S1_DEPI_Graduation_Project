import PageHeader from "../../components/PageHeader.jsx";
import DataState from "../../components/DataState.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useApi } from "../../hooks/useApi.js";
import { api } from "../../services/api.js";

const pct = (n, total) => (total ? Math.round((n / total) * 100) + "%" : "0%");

function Statistics() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const { data, loading, error, reload } = useApi(() => api.get("/admin/stats"), []);
  const s = data?.data.stats;

  const items = s && [
    { title: isArabic ? "الحسابات النشطة" : "Active accounts", number: `${s.activeUsers} / ${s.users}`, width: pct(s.activeUsers, s.users) },
    { title: isArabic ? "الأطباء النشطون" : "Active doctors", number: `${s.activeDoctors} / ${s.doctors}`, width: pct(s.activeDoctors, s.doctors) },
    { title: isArabic ? "المواعيد المكتملة" : "Completed appointments", number: `${s.appointments.completed} / ${s.appointments.total}`, width: pct(s.appointments.completed, s.appointments.total) },
    { title: isArabic ? "المواعيد المجدولة" : "Scheduled appointments", number: `${s.appointments.scheduled} / ${s.appointments.total}`, width: pct(s.appointments.scheduled, s.appointments.total) },
    { title: isArabic ? "المواعيد الملغاة" : "Cancelled appointments", number: `${s.appointments.cancelled} / ${s.appointments.total}`, width: pct(s.appointments.cancelled, s.appointments.total) },
    { title: isArabic ? "مستخدمون جدد هذا الأسبوع" : "New users this week", number: s.newUsersThisWeek, width: pct(s.newUsersThisWeek, s.users) },
  ];

  return (
    <div>
      <PageHeader title={isArabic ? "الإحصائيات" : "Statistics"} subtitle={isArabic ? "إحصائيات ومؤشرات المنصة" : "Platform statistics and indicators"} />
      <DataState loading={loading} error={error} onRetry={reload}>
        <div className="row g-3">
          {items?.map((item) => (
            <div className="col-12 col-md-6" key={item.title}>
              <div className="card-box p-4 h-100">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="mb-0">{item.title}</h6>
                  <h4 className="mb-0">{item.number}</h4>
                </div>
                <div className="progress" style={{ height: "8px" }}>
                  <div className="progress-bar" role="progressbar" style={{ width: item.width }}></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </DataState>
    </div>
  );
}

export default Statistics;
