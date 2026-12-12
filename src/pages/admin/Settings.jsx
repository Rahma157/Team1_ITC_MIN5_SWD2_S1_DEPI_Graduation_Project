import PageHeader from "../../components/PageHeader.jsx";
import AccountForm from "../../components/AccountForm.jsx";
import ChangePasswordForm from "../../components/ChangePasswordForm.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

// Real settings only: the admin's own account + password. (System switches such as "maintenance mode" have no API behind them.)
function Settings() {
  const { lang } = useLanguage();
  const ar = lang === "ar";
  return (
    <div>
      <PageHeader title={ar ? "الإعدادات" : "Settings"} subtitle={ar ? "حسابك وكلمة المرور" : "Your account and password"} />
      <AccountForm />
      <ChangePasswordForm />
    </div>
  );
}

export default Settings;
