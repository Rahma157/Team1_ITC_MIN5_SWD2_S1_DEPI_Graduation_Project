import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { api } from "../../services/api.js";
import doctorImage from "../../assets/images/auth/doctor-patient.jpg";
import "../../styles/public/Login.css";

const roles = ["patient", "doctor", "admin"];

function Login() {
  const { role } = useParams();
  const { login } = useAuth();
  const { lang, toggleLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const isArabic = lang === "ar";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!roles.includes(role)) return <Navigate to="/roles" replace />;

  const handleLanguageChange = () => {
    setIsLoading(true);
    setTimeout(() => {
      toggleLang();
      setIsLoading(false);
    }, 800);
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    if (!email || !password) {
      setError(t("login.required"));
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.post("/auth/login", { email, password });
      const { user, token } = response.data;

      if (!roles.includes(user.role)) throw new Error("Invalid account role");

      login(user, token);
      navigate("/" + user.role);
    } catch (requestError) {
      if (requestError.message === "Email or password is incorrect") {
        setError(t("login.invalidCredentials"));
      } else if (requestError.message === "This account has been disabled") {
        setError(t("login.disabled"));
      } else {
        setError(isArabic ? t("api.loadError") : requestError.message || t("api.loadError"));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`login-page ${isArabic ? "arabic" : "english"}`}>
      <div className="login-image">
        <img src={doctorImage} alt="Doctor and patient" />
        <div className="image-overlay" dir={isArabic ? "rtl" : "ltr"}>
          <h2>{isArabic ? "صحتك في أيد أمينة" : "Your Health, Our Priority"}</h2>
          <p>{isArabic ? "سجلك الصحي في مكان واحد" : "Your health records in one place"}</p>
        </div>
      </div>

      <div className="login-content" dir={isArabic ? "rtl" : "ltr"}>
        <header className="login-header">
          <h2 className="logo">شفا <span>SHIFA</span></h2>
          <div className="auth-controls">
            <button className="language-btn" type="button" onClick={toggleTheme} aria-label={isArabic ? "تغيير المظهر" : "Toggle theme"}>
              <i className={`bi ${theme === "light" ? "bi-moon" : "bi-sun"}`} aria-hidden="true" />
            </button>
            <button className="language-btn" type="button" onClick={handleLanguageChange} disabled={isLoading}>
              {isArabic ? "English" : "العربية"}
            </button>
          </div>
        </header>

        <div className="login-form-container">
          <h1>{isArabic ? "أهلاً بعودتك!" : "Welcome Back!"}</h1>
          <p className="subtitle">{t("login.subtitle", { role: t("role." + role) })}</p>

          <form onSubmit={handleLogin}>
            <div className="input-group">
              <label htmlFor="login-email">{t("auth.email")}</label>
              <input id="login-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder={isArabic ? "أدخل بريدك الإلكتروني" : "Enter your email"} required />
            </div>

            <div className="input-group">
              <label htmlFor="login-password">{t("auth.password")}</label>
              <div className="password-wrapper">
                <input id="login-password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={t("auth.passwordPlaceholder")} required />
                <button type="button" className="toggle-password" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? (isArabic ? "إخفاء" : "Hide") : (isArabic ? "إظهار" : "Show")}
                </button>
              </div>
            </div>

            <div className="form-options">
              <label className="remember"><input type="checkbox" />{t("login.remember")}</label>
              <Link to="/forgot-password">{t("login.forgot")}</Link>
            </div>

            {error && <div className="login-error-message" role="alert">{error}</div>}
            <button type="submit" className="login-btn" disabled={isSubmitting}>{t("login.submit")}</button>
          </form>

          {role === "patient" && (
            <p className="register-text">
              {t("login.noAccount")} <Link to="/register">{t("login.register")}</Link>
            </p>
          )}
        </div>
      </div>

      {isLoading && (
        <div className="language-loading" dir="ltr">
          <h2 className="loading-logo">شفا <span>SHIFA</span></h2>
          <div className="loading-spinner"></div>
          <p>{isArabic ? "جارٍ تغيير اللغة..." : "Changing language..."}</p>
        </div>
      )}
    </div>
  );
}

export default Login;
