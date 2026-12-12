import { useTheme } from "../context/ThemeContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

function ToggleButtons({ light }) {
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang } = useLanguage();
  const btnClass = light ? "btn border-0 text-white" : "btn border-0";

  return (
    <div className="d-flex align-items-center">
      <button className={btnClass + " fs-5"} onClick={toggleTheme}>
        <i className={theme === "light" ? "bi bi-moon" : "bi bi-sun"}></i>
      </button>
      <button className={btnClass} onClick={toggleLang}>
        <i className="bi bi-translate"></i> {lang === "ar" ? "English" : "العربية"}
      </button>
    </div>
  );
}

export default ToggleButtons;
