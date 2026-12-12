import UserTable from "./UserTable.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

function UsersRoles() {
  const { lang } = useLanguage();
  const ar = lang === "ar";
  return <UserTable title={ar ? "المستخدمون والأدوار" : "Users & Roles"} subtitle={ar ? "إدارة حسابات المستخدمين وصلاحياتهم" : "Manage user accounts and roles"} />;
}
export default UsersRoles;
