import { useState } from "react";
import { Link } from "react-router-dom";
import Logo from "../../components/Logo.jsx";
import ToggleButtons from "../../components/ToggleButtons.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import teamImg from "../../assets/images/public/team.jpg";

const features = [
  { id: "f1", icon: "bi-calendar3" },
  { id: "f2", icon: "bi-beaker" },
  { id: "f3", icon: "bi-capsule" },
  { id: "f4", icon: "bi-chat-square" },
  { id: "f5", icon: "bi-stars" },
  { id: "f6", icon: "bi-file-earmark-code" },
];

const steps = ["step1", "step2", "step3"];
const questions = ["1", "2", "3", "4"];

function Landing() {
  const { t } = useLanguage();
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <div>
      <section className="hero" style={{ "--page-img": `url(${teamImg})` }}>
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-5">
            <div className="bg-white rounded-3 px-3 py-2">
              <Logo />
            </div>
            <ToggleButtons light />
          </div>
          <div className="col-lg-7">
            <h1 className="mb-3">{t("landing.heroTitle")}</h1>
            <p className="mb-4">{t("landing.heroText")}</p>
            <Link to="/roles" className="btn btn-light btn-lg px-4 me-2">{t("landing.loginBtn")}</Link>
            <a href="#features" className="btn btn-outline-light btn-lg px-4">{t("landing.exploreBtn")}</a>
          </div>
        </div>
      </section>

      <section id="features" className="py-5">
        <div className="container">
          <h2 className="text-center mb-4">{t("landing.featuresTitle")}</h2>
          <div className="row g-3">
            {features.map((f) => (
              <div className="col-md-6 col-lg-4" key={f.id}>
                <div className="card-box p-4 h-100">
                  <span className="feature-icon">
                    <i className={"bi " + f.icon}></i>
                  </span>
                  <h5>{t("landing." + f.id + ".title")}</h5>
                  <p className="text-secondary mb-0">{t("landing." + f.id + ".text")}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-5" style={{ background: "var(--card-bg)" }}>
        <div className="container">
          <h2 className="text-center mb-4">{t("landing.howTitle")}</h2>
          <div className="row g-3">
            {steps.map((s, i) => (
              <div className="col-md-4" key={s}>
                <div className="card-box p-4 text-center">
                  <span className="step-number mb-2">{i + 1}</span>
                  <p className="mb-0 fw-semibold">{t("landing." + s)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-5">
        <div className="container text-center">
          <i className="bi bi-shield-check fs-2" style={{ color: "var(--primary)" }}></i>
          <h2 className="mb-2">{t("landing.privacyTitle")}</h2>
          <p className="text-secondary mb-5">{t("landing.privacyText")}</p>

          <h3 className="mb-3">{t("landing.faqTitle")}</h3>
          <div className="mx-auto" style={{ maxWidth: 700 }}>
            {questions.map((n, i) => (
              <div className="card-box mb-2" key={n}>
                <button className="faq-question" onClick={() => setOpenIndex(openIndex === i ? null : i)}>
                  <span>{t("landing.q" + n)}</span>
                  <i className={openIndex === i ? "bi bi-chevron-up" : "bi bi-chevron-down"}></i>
                </button>
                {openIndex === i && <p className="px-3 pb-3 mb-0 text-secondary text-start">{t("landing.a" + n)}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-5">
        <div className="container">
          <div className="cta-box">
            <h2 className="mb-2">{t("landing.ctaTitle")}</h2>
            <p className="mb-3">{t("landing.ctaText")}</p>
            <Link to="/register" className="btn btn-light px-4">{t("landing.ctaBtn")}</Link>
          </div>
        </div>
      </section>

      <footer className="border-top py-4" style={{ borderColor: "var(--line)" }}>
        <div className="container d-flex justify-content-between flex-wrap gap-3">
          <Logo />
          <span className="text-secondary">support@shifa.health</span>
          <span className="text-secondary">{t("landing.rights")}</span>
        </div>
      </footer>
    </div>
  );
}

export default Landing;
