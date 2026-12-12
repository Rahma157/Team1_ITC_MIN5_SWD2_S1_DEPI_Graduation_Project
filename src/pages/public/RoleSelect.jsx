import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import teamImage from "../../assets/images/public/team.jpg";
import "../../styles/public/RoleSelect.css";

const roles = [
  { key: "patient", icon: "bi-person-fill", iconClass: "patient-icon" },
  { key: "doctor", icon: "bi-person-badge-fill", iconClass: "doctor-icon" },
  { key: "admin", icon: "bi-shield-check", iconClass: "admin-icon" },
];

function RoleSelect() {
  const { lang, dir, toggleLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const isArabic = lang === "ar";

  return (
    <div className="role-selection-page" dir={dir}>
      <div className="role-background" aria-hidden="true">
        <img src={teamImage} alt="" />
      </div>
      <main className="role-selection-container">
        <div className="role-top-bar">
          <div className="role-logo">شفا <span>SHIFA</span></div>
          <div className="auth-controls">
            <button className="role-language-btn" type="button" onClick={toggleTheme} aria-label={isArabic ? "تغيير المظهر" : "Toggle theme"}>
              <i className={`bi ${theme === "light" ? "bi-moon" : "bi-sun"}`} aria-hidden="true" />
            </button>
            <button className="role-language-btn" type="button" onClick={toggleLang}>
              {isArabic ? "English" : "العربية"}
            </button>
          </div>
        </div>

        <header className="role-header">
          <h1>SHIFA <span>CARE</span></h1>
          <p>{isArabic ? "مرحباً بك في بوابة الرعاية الصحية" : "Welcome to the Healthcare Portal"}</p>
        </header>

        <section className="role-title">
          <h2>{t("roles.title")}</h2>
          <p>{t("roles.subtitle")}</p>
        </section>

        <div className="role-cards">
          {roles.map((role) => (
            <Link key={role.key} to={`/login/${role.key}`} className="role-card">
              <div className={`role-icon ${role.iconClass}`}><i className={`bi ${role.icon}`} aria-hidden="true" /></div>
              <h3>{t(`roles.${role.key}Title`)}</h3>
              <p>{t(`roles.${role.key}Text`)}</p>
              <span className="role-action">
                {isArabic ? `متابعة ${role.key === "patient" ? "كمريض" : role.key === "doctor" ? "كطبيب" : "كإدارة"}` : `Continue as ${role.key === "admin" ? "Admin" : role.key}`}
                <i className={`bi ${dir === "rtl" ? "bi-arrow-left" : "bi-arrow-right"}`} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>

        <footer className="role-footer">SHIFA CARE © 2026</footer>
      </main>
    </div>
  );
}

export default RoleSelect;
