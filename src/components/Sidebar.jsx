import { NavLink, useNavigate } from "react-router-dom";
import Logo from "./Logo.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

function Sidebar({ menu, open, onClose }) {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <aside className={open ? "sidebar open" : "sidebar"}>
      <div className="px-2 mb-4">
        <Logo />
      </div>

      <nav className="flex-grow-1 overflow-auto">
        {menu.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            onClick={onClose}
            className={({ isActive }) => (isActive ? "sidebar-link active" : "sidebar-link")}
          >
            <i className={"bi " + item.icon}></i>
            <span>{t(item.label)}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-user">
        <div className="d-flex align-items-center gap-2 mb-3 px-2">
          <span className="avatar">{user?.name?.charAt(0)}</span>
          <div>
            <div className="fw-bold">{user?.name}</div>
            <small className="text-white-50">{t("role." + user?.role)}</small>
          </div>
        </div>
        <button className="sidebar-link w-100 border-0 bg-transparent" onClick={handleLogout}>
          <i className="bi bi-box-arrow-right"></i>
          <span>{t("logout")}</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
