// Date helpers for ISO strings coming from the API.
const locale = (lang) => (lang === "ar" ? "ar-EG" : "en-GB");

export function formatDate(iso, lang = "en") {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString(locale(lang), { day: "numeric", month: "short", year: "numeric" });
}
export function formatTime(iso, lang = "en") {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString(locale(lang), { hour: "2-digit", minute: "2-digit", hour12: true });
}
export const formatDateTime = (iso, lang = "en") => `${formatDate(iso, lang)} - ${formatTime(iso, lang)}`;

// <input type="date"> value (YYYY-MM-DD) in LOCAL time
export function toDateInput(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
// date + "HH:MM" (local time) -> ISO string for the API
export const combineDateTime = (dateStr, timeStr = "09:00") => new Date(`${dateStr}T${timeStr}:00`).toISOString();
export function ageFrom(iso) {
  if (!iso) return null;
  const b = new Date(iso);
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  if (now < new Date(now.getFullYear(), b.getMonth(), b.getDate())) age -= 1;
  return age;
}
export const formatValue = (value, unit) => `${value}${unit ? " " + unit : ""}`;
