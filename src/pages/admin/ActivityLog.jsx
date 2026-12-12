import { useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import DataState from "../../components/DataState.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useApi } from "../../hooks/useApi.js";
import { api, qs } from "../../services/api.js";
import { formatDateTime } from "../../utils/format.js";

const ACTIONS = { READ: ["قراءة", "Read", "info"], CREATE: ["إنشاء", "Create", "success"], UPDATE: ["تحديث", "Update", "warning"], DELETE: ["حذف", "Delete", "danger"] };
const RESOURCES = { Patient: ["مريض", "Patient"], User: ["مستخدم", "User"], LabResult: ["نتيجة تحليل", "Lab result"], Medication: ["دواء", "Medication"], Appointment: ["موعد", "Appointment"], Note: ["ملاحظة", "Note"], Message: ["رسالة", "Message"] };

// Who opened / changed what, on which patient, when - denied attempts (403) are logged too.
function ActivityLog() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const [f, setF] = useState({ action: "all", resource: "all", from: "", to: "" });
  const i = isArabic ? 0 : 1;

  const { data, loading, error, reload } = useApi(() => api.get("/admin/audit-logs" + qs({
    limit: 100, action: f.action, resource: f.resource,
    from: f.from && new Date(f.from + "T00:00:00").toISOString(), to: f.to && new Date(f.to + "T23:59:59").toISOString(),
  })), [f.action, f.resource, f.from, f.to]);
  const logs = data?.data.auditLogs ?? [];
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <div>
      <PageHeader title={isArabic ? "سجل النشاط" : "Activity Log"} subtitle={isArabic ? "من فتح أو عدّل أي سجل، ومتى" : "Who opened or changed which record, and when"} />
      <div className="card-box p-3 p-md-4">
        <div className="d-flex gap-2 flex-wrap mb-3">
          <select className="form-select w-auto" value={f.action} onChange={set("action")}>
            <option value="all">{isArabic ? "كل العمليات" : "All actions"}</option>
            {Object.entries(ACTIONS).map(([k, v]) => <option key={k} value={k}>{v[i]}</option>)}
          </select>
          <select className="form-select w-auto" value={f.resource} onChange={set("resource")}>
            <option value="all">{isArabic ? "كل السجلات" : "All resources"}</option>
            {Object.entries(RESOURCES).map(([k, v]) => <option key={k} value={k}>{v[i]}</option>)}
          </select>
          <input type="date" className="form-control w-auto" value={f.from} onChange={set("from")} aria-label="from" />
          <input type="date" className="form-control w-auto" value={f.to} onChange={set("to")} aria-label="to" />
        </div>
        <DataState loading={loading} error={error} onRetry={reload}>
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead><tr><th>{isArabic ? "العملية" : "Action"}</th><th>{isArabic ? "المستخدم" : "User"}</th><th>{isArabic ? "المريض" : "Patient"}</th><th>{isArabic ? "النتيجة" : "Result"}</th><th>{isArabic ? "الوقت" : "Time"}</th><th>IP</th></tr></thead>
              <tbody>
                {logs.map((l) => {
                  const a = ACTIONS[l.action] || [l.action, l.action, "secondary"];
                  return (
                    <tr key={l.id}>
                      <td><span className={`badge text-bg-${a[2]} me-2`}>{a[i]}</span>{(RESOURCES[l.resource] || [l.resource, l.resource])[i]}</td>
                      <td>{l.userInfo?.name || "—"} <small className="text-secondary">{l.userInfo?.role}</small></td>
                      <td>{l.patientInfo?.name || "—"}</td>
                      <td><span className={`badge text-bg-${l.statusCode >= 400 ? "danger" : "success"}`}>{l.statusCode ?? "—"}</span></td>
                      <td>{formatDateTime(l.createdAt, lang)}</td>
                      <td dir="ltr" className="text-start">{l.ip || "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {logs.length === 0 && <p className="text-center text-secondary py-4 mb-0">{isArabic ? "لا توجد نتائج" : "No results found"}</p>}
          </div>
        </DataState>
      </div>
    </div>
  );
}

export default ActivityLog;
