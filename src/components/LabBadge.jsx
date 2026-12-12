import { useLanguage } from "../context/LanguageContext.jsx";

const TEXT = { normal: ["طبيعي", "Normal"], high: ["مرتفع", "High"], low: ["منخفض", "Low"] };
// The backend computes `status`; the UI only colours by it: normal = green, high = red, low = orange.
const STYLE = {
  normal: { backgroundColor: "#198754", color: "#fff" },
  high: { backgroundColor: "#dc3545", color: "#fff" },
  low: { backgroundColor: "#fd7e14", color: "#fff" },
};

function LabBadge({ status }) {
  const { lang } = useLanguage();
  return <span className="badge" style={STYLE[status]}>{TEXT[status]?.[lang === "ar" ? 0 : 1] ?? status}</span>;
}
export default LabBadge;
