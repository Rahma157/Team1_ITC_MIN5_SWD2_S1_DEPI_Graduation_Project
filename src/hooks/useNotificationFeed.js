import { useCallback, useState } from "react";
import { useApi } from "./useApi.js";
import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { formatDateTime } from "../utils/format.js";

// Notifications are DERIVED from the user's real data (upcoming appointments, abnormal labs, active medications).
// Read / dismissed state is a per-user browser convenience (the API has no notifications resource).
const DAY = 86400000;

function load(key) {
  try { return JSON.parse(localStorage.getItem(key)) || { read: [], dismissed: [] }; } catch { return { read: [], dismissed: [] }; }
}

export function useNotificationFeed(role, lang) {
  const { user } = useAuth();
  const ar = lang === "ar";
  const key = `shifa_notif_${user?.id}`;
  const [state, setState] = useState(() => load(key));

  const { data, loading, error, reload } = useApi(async () => {
    const base = role === "doctor" ? "/doctor" : "/me";
    const from = encodeURIComponent(new Date().toISOString());
    const [appts, labs, meds] = await Promise.all([
      api.get(`${base}/appointments?status=scheduled&from=${from}&sort=date&limit=20`),
      api.get(`${base}/lab-results?sort=-date&limit=30`),
      role === "patient" ? api.get("/me/medications?isActive=true&limit=20") : Promise.resolve(null),
    ]);
    return { appts: appts.data.appointments, labs: labs.data.labResults, meds: meds ? meds.data.medications : [] };
  }, [role]);

  const items = [];
  const who = (x) => (role === "doctor" ? x.patientInfo?.name : x.doctorInfo?.name) || "";
  (data?.appts ?? []).forEach((a) => {
    if (new Date(a.date) - Date.now() > 7 * DAY) return;
    items.push({
      id: `appt-${a.id}`, type: "appointment", at: a.date,
      title: ar ? "موعد طبي قادم" : "Upcoming appointment",
      description: ar ? `موعد مع ${who(a)} في ${formatDateTime(a.date, lang)}${a.reason ? ` - ${a.reason}` : ""}` : `Appointment with ${who(a)} on ${formatDateTime(a.date, lang)}${a.reason ? ` - ${a.reason}` : ""}`,
    });
  });
  (data?.labs ?? []).forEach((l) => {
    if (l.status === "normal" || Date.now() - new Date(l.date) > 30 * DAY) return;
    const st = l.status === "high" ? (ar ? "مرتفعة" : "high") : (ar ? "منخفضة" : "low");
    items.push({
      id: `lab-${l.id}`, type: "lab", at: l.date,
      title: ar ? "نتيجة تحليل غير طبيعية" : "Abnormal lab result",
      description: ar ? `${l.testName}: ${l.value} ${l.unit || ""} (${st})${role === "doctor" ? ` - ${l.patientInfo?.name || ""}` : ""}` : `${l.testName}: ${l.value} ${l.unit || ""} (${st})${role === "doctor" ? ` - ${l.patientInfo?.name || ""}` : ""}`,
    });
  });
  (data?.meds ?? []).forEach((m) => {
    items.push({
      id: `med-${m.id}`, type: "medication", at: m.startDate,
      title: ar ? "دواء مستمر" : "Active medication",
      description: ar ? `${m.name} - ${m.dose} - ${m.frequency}` : `${m.name} - ${m.dose} - ${m.frequency}`,
    });
  });

  const persist = useCallback((next) => { setState(next); try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* ignore */ } }, [key]);

  const visible = items
    .filter((n) => !state.dismissed.includes(n.id))
    .map((n) => ({ ...n, read: state.read.includes(n.id), time: formatDateTime(n.at, lang) }))
    .sort((a, b) => (a.type === "appointment" && b.type === "appointment" ? new Date(a.at) - new Date(b.at) : new Date(b.at) - new Date(a.at)));

  return {
    notifications: visible, loading, error, reload,
    markRead: (id) => persist({ ...state, read: [...new Set([...state.read, id])] }),
    markAllRead: () => persist({ ...state, read: [...new Set([...state.read, ...visible.map((n) => n.id)])] }),
    dismiss: (id) => persist({ ...state, dismissed: [...new Set([...state.dismissed, id])] }),
  };
}
