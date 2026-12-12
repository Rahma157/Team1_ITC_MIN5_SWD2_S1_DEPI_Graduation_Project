import { Link } from "react-router-dom";
import Logo from "./Logo.jsx";
import ToggleButtons from "./ToggleButtons.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

function AuthLayout({ children, image, position = "center" }) {
  const { t } = useLanguage();

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-lg-6 p-4 d-flex flex-column" style={{ minHeight: "100vh" }}>
          <div className="d-flex justify-content-between align-items-center">
            <Link to="/"><Logo /></Link>
            <ToggleButtons />
          </div>
          <div className="my-auto mx-auto w-100" style={{ maxWidth: 450 }}>
            {children}
          </div>
        </div>

        <div className="col-lg-6 d-none d-lg-block p-0">
          <div className="login-side" style={{ "--side-img": `url(${image})`, "--side-pos": position }}>
            <h2>{t("auth.sideText")}</h2>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
