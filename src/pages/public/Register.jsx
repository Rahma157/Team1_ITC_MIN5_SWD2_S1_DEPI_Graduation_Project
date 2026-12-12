import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { api } from "../../services/api.js";
import doctorImage from "../../assets/images/auth/doctor-patient.jpg";
import "../../styles/public/Register.css";

function Register() {
  const { login } = useAuth();
  const { lang, toggleLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const isArabic = lang === "ar";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleLanguageChange = () => {
    setIsLoading(true);
    setTimeout(() => {
      toggleLang();
      setIsLoading(false);
    }, 800);
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setError("");

    if (!name || !email || !password || !confirmPassword) {
      setError(t("register.required"));
      return;
    }
    if (password.length < 8) {
      setError(t("register.short"));
      return;
    }
    if (password !== confirmPassword) {
      setError(t("register.mismatch"));
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.post("/auth/register", {
        name,
        email,
        password,
      });
      login(response.data.user, response.data.token);
      setShowSuccess(true);
      setTimeout(() => navigate("/patient"), 1800);
    } catch (requestError) {
      if (requestError.message?.includes("Email is already in use")) {
        setError(t("register.emailExists"));
      } else if (requestError.message?.startsWith("Password must")) {
        setError(t("register.passwordPolicy"));
      } else if (isArabic || requestError.name === "TypeError") {
        setError(t("register.failed"));
      } else {
        setError(requestError.message || t("register.failed"));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`register-page ${isArabic ? "arabic" : "english"}`}>
      <div className="register-content" dir={isArabic ? "rtl" : "ltr"}>
        <header className="register-header">
          <h2 className="register-logo">شفا <span>SHIFA</span></h2>
          <div className="auth-controls">
            <button className="register-language-btn" type="button" onClick={toggleTheme} aria-label={isArabic ? "تغيير المظهر" : "Toggle theme"} disabled={showSuccess}>
              <i className={`bi ${theme === "light" ? "bi-moon" : "bi-sun"}`} aria-hidden="true" />
            </button>
            <button className="register-language-btn" type="button" onClick={handleLanguageChange} disabled={isLoading || showSuccess}>
              {isArabic ? "English" : "العربية"}
            </button>
          </div>
        </header>

        <div className="register-form-container">
          <h1>{isArabic ? "إنشاء حساب جديد" : "Create Account"}</h1>
          <p className="register-subtitle">{t("register.subtitle")}</p>

          <form onSubmit={handleRegister}>
            <div className="register-input-group">
              <label htmlFor="register-name">{t("register.name")}</label>
              <input id="register-name" type="text" value={name} onChange={(event) => setName(event.target.value)} placeholder={isArabic ? "أدخل اسمك بالكامل" : "Enter your full name"} required />
            </div>
            <div className="register-input-group">
              <label htmlFor="register-email">{t("auth.email")}</label>
              <input id="register-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder={isArabic ? "أدخل بريدك الإلكتروني" : "Enter your email"} required />
            </div>
            <div className="register-input-group">
              <label htmlFor="register-password">{t("auth.password")}</label>
              <div className="register-password-wrapper">
                <input id="register-password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isArabic ? "أنشئ كلمة مرور" : "Create a password"} required />
                <button type="button" onClick={() => setShowPassword(!showPassword)}>{showPassword ? (isArabic ? "إخفاء" : "Hide") : (isArabic ? "إظهار" : "Show")}</button>
              </div>
            </div>
            <div className="register-input-group">
              <label htmlFor="register-confirm">{t("register.confirm")}</label>
              <div className="register-password-wrapper">
                <input id="register-confirm" type={showConfirmPassword ? "text" : "password"} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder={isArabic ? "أعد إدخال كلمة المرور" : "Confirm your password"} required />
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>{showConfirmPassword ? (isArabic ? "إخفاء" : "Hide") : (isArabic ? "إظهار" : "Show")}</button>
              </div>
            </div>

            {error && <p className="register-error-message" role="alert">{error}</p>}
            <button type="submit" className="register-submit-btn" disabled={showSuccess || isSubmitting}>{t("register.submit")}</button>
          </form>

          <p className="register-login-text">
            {t("register.haveAccount")} <Link to="/login/patient">{isArabic ? "تسجيل الدخول" : "Sign In"}</Link>
          </p>
        </div>
      </div>

      <div className="register-image">
        <img src={doctorImage} alt="Doctor and patient" />
        <div className="register-image-overlay" dir={isArabic ? "rtl" : "ltr"}>
          <h2>{isArabic ? "رحلتك الصحية تبدأ هنا" : "Your Health Journey Starts Here"}</h2>
          <p>{isArabic ? "تابع سجلك الطبي وكن دائماً على اطلاع بصحتك" : "Manage your medical records and stay informed"}</p>
        </div>
      </div>

      {showSuccess && (
        <div className="register-success-overlay">
          <div className="register-success-box" dir={isArabic ? "rtl" : "ltr"}>
            <div className="register-success-icon">✓</div>
            <h2>{isArabic ? "تم إنشاء الحساب بنجاح!" : "Account Created Successfully!"}</h2>
            <p>{isArabic ? "أهلاً بك في SHIFA CARE" : "Welcome to SHIFA CARE"}</p>
            <p>{isArabic ? "جارٍ الانتقال إلى الصفحة الرئيسية..." : "Redirecting to your dashboard..."}</p>
          </div>
        </div>
      )}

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

export default Register;
