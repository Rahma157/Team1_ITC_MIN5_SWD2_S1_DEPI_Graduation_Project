import { useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import DataState from "../../components/DataState.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useApi } from "../../hooks/useApi.js";
import { api, qs } from "../../services/api.js";
import { formatDate, formatTime } from "../../utils/format.js";

const STATUS = { scheduled: ["مجدول", "Scheduled", "warning"], completed: ["مكتمل", "Completed", "success"], cancelled: ["ملغي", "Cancelled", "secondary"] };

// The admin sees the SCHEDULE only (who / with whom / when) - the medical reason is never sent to him.
function Appointments() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const [status, setStatus] = useState("all");
  const { data, loading, error, reload } = useApi(() => api.get("/admin/appointments" + qs({ limit: 100, status })), [status]);
  const rows = data?.data.appointments ?? [];

  return (
    <div>
      <PageHeader title={isArabic ? "المواعيد" : "Appointments"} subtitle={isArabic ? "متابعة جدول المواعيد (بدون تفاصيل طبية)" : "Appointment schedule (no medical details)"} />
      <div className="card-box p-3 p-md-4">
        <select className="form-select w-auto mb-3" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">{isArabic ? "كل المواعيد" : "All"}</option>
          {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v[isArabic ? 0 : 1]}</option>)}
        </select>
        <DataState loading={loading} error={error} onRetry={reload}>
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead><tr><th>{isArabic ? "المريض" : "Patient"}</th><th>{isArabic ? "الطبيب" : "Doctor"}</th><th>{isArabic ? "التاريخ" : "Date"}</th><th>{isArabic ? "الوقت" : "Time"}</th><th>{isArabic ? "الحالة" : "Status"}</th></tr></thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id}>
                    <td>{a.patientInfo?.name}</td><td>{a.doctorInfo?.name}</td><td>{formatDate(a.date, lang)}</td><td>{formatTime(a.date, lang)}</td>
                    <td><span className={`badge text-bg-${STATUS[a.status][2]}`}>{STATUS[a.status][isArabic ? 0 : 1]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && <p className="text-center text-secondary py-4 mb-0">{isArabic ? "لا توجد نتائج" : "No results found"}</p>}
          </div>
        </DataState>
      </div>
    </div>
  );
}

export default Appointments;
