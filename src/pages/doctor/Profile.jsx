import PageHeader from "../../components/PageHeader.jsx";
import AccountForm from "../../components/AccountForm.jsx";
import ChangePasswordForm from "../../components/ChangePasswordForm.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

function Profile() {
  const { lang } = useLanguage();
  const ar = lang === "ar";
  return (
    <div className="doctor-profile-page">
      <PageHeader title={ar ? "الملف الشخصي" : "My Profile"} subtitle={ar ? "عرض وإدارة بياناتك الشخصية والمهنية" : "View and manage your personal and professional information"} />
      <AccountForm withSpecialty />
      <ChangePasswordForm />
    </div>
  );
}

export default Profile;
