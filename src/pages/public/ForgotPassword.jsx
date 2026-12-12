import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../../components/AuthLayout.jsx";
import doctorImg from "../../assets/images/auth/doctor-hero.jpg";
import { useLanguage } from "../../context/LanguageContext.jsx";

function ForgotPassword() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) return;
    setSent(true);
  };

  return (
    <AuthLayout image={doctorImg} position="center top">
      <h2 className="mb-1">{t("forgot.title")}</h2>
      <p className="text-secondary mb-4">{t("forgot.subtitle")}</p>

      {sent ? (
        <div className="alert alert-success">{t("forgot.sent")}</div>
      ) : (
        <form onSubmit={handleSubmit}>
          <label className="form-label fw-semibold">{t("auth.email")}</label>
          <input
            type="email"
            className="form-control mb-3"
            required
            placeholder="name@domain.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button type="submit" className="btn btn-primary w-100 py-2">{t("forgot.submit")}</button>
        </form>
      )}

      <p className="text-center mt-4 mb-0">
        <Link to="/roles">{t("forgot.back")}</Link>
      </p>
    </AuthLayout>
  );
}

export default ForgotPassword;
