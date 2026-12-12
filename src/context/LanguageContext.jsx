import { createContext, useContext, useEffect, useState } from "react";
import rtlCss from "bootstrap/dist/css/bootstrap.rtl.min.css?url";
import ltrCss from "bootstrap/dist/css/bootstrap.min.css?url";
import { dictionary } from "../i18n/index.js";

const LanguageContext = createContext();

function applyLanguage(lang) {
  let link = document.getElementById("bootstrap-css");
  if (!link) {
    link = document.createElement("link");
    link.id = "bootstrap-css";
    link.rel = "stylesheet";
    document.head.prepend(link);
  }
  link.href = lang === "ar" ? rtlCss : ltrCss;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
}

applyLanguage(localStorage.getItem("lang") || "ar");

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(localStorage.getItem("lang") || "ar");

  useEffect(() => {
    applyLanguage(lang);
    localStorage.setItem("lang", lang);
  }, [lang]);

  const toggleLang = () => setLang(lang === "ar" ? "en" : "ar");

  const t = (key, vars = {}) => {
    let text = dictionary[lang][key] || key;
    Object.keys(vars).forEach((name) => {
      text = text.replace("{" + name + "}", vars[name]);
    });
    return text;
  };

  const dir = lang === "ar" ? "rtl" : "ltr";

  return (
    <LanguageContext.Provider value={{ lang, dir, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
