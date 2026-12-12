import UserTable from "./UserTable.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

function Doctors() {
  const { lang } = useLanguage();
  const ar = lang === "ar";
  return <UserTable fixedRole="doctor" title={ar ? "الأطباء" : "Doctors"} subtitle={ar ? "إدارة حسابات الأطباء" : "Manage doctor accounts"} />;
}
export default Doctors;
