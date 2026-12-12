import { useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import DataState from "../../components/DataState.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useNotificationFeed } from "../../hooks/useNotificationFeed.js";

const TYPES = { appointment: ["bi-calendar-check", "primary"], lab: ["bi-exclamation-triangle", "danger"] };

// Derived from real data: upcoming appointments (7 days) and abnormal lab results of MY patients (30 days).
function Notifications() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const [filter, setFilter] = useState("all");
  const { notifications, loading, error, reload, markRead, markAllRead, dismiss } = useNotificationFeed("doctor", lang);

  const shown = notifications.filter((n) => (filter === "all" ? true : filter === "unread" ? !n.read : n.type === filter));
  const unread = notifications.filter((n) => !n.read).length;
  const filters = [["all", isArabic ? "الكل" : "All"], ["unread", isArabic ? "غير مقروء" : "Unread"], ["appointment", isArabic ? "المواعيد" : "Appointments"], ["lab", isArabic ? "التحاليل" : "Lab results"]];

  return (
    <div>
      <PageHeader
        title={isArabic ? "الإشعارات" : "Notifications"}
        subtitle={isArabic ? `${unread} إشعارات غير مقروءة` : `${unread} unread notifications`}
        action={unread > 0 && <button className="btn btn-outline-primary" onClick={markAllRead}><i className="bi bi-check2-all me-2" />{isArabic ? "قراءة الكل" : "Mark all read"}</button>}
      />
      <div className="d-flex gap-2 flex-wrap mb-3">
        {filters.map(([id, label]) => <button key={id} className={`btn btn-sm ${filter === id ? "btn-primary" : "btn-outline-primary"}`} onClick={() => setFilter(id)}>{label}</button>)}
      </div>
      <DataState loading={loading} error={error} onRetry={reload}>
        {shown.length === 0 && <div className="card-box p-4 text-center text-secondary">{isArabic ? "لا توجد إشعارات" : "No notifications"}</div>}
        {shown.map((n) => {
          const [icon, color] = TYPES[n.type];
          return (
            <div className={`card-box p-3 mb-2 d-flex gap-3 align-items-start ${n.read ? "" : "border-start border-4 border-" + color}`} key={n.id}>
              <i className={`bi ${icon} fs-4 text-${color}`} />
              <div className="flex-grow-1">
                <strong>{n.title}</strong>
                <p className="mb-1">{n.description}</p>
                <small className="text-secondary">{n.time}</small>
              </div>
              <div className="d-flex gap-2">
                {!n.read && <button className="btn btn-sm btn-outline-success" onClick={() => markRead(n.id)} title={isArabic ? "تحديد كمقروء" : "Mark as read"}><i className="bi bi-check-lg" /></button>}
                <button className="btn btn-sm btn-outline-danger" onClick={() => dismiss(n.id)} title={isArabic ? "حذف" : "Delete"}><i className="bi bi-trash" /></button>
              </div>
            </div>
          );
        })}
      </DataState>
    </div>
  );
}

export default Notifications;
