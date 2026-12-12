import Logo from "./Logo.jsx";
import ToggleButtons from "./ToggleButtons.jsx";

function Topbar({ onMenuClick }) {
  return (
    <header className="topbar d-flex align-items-center justify-content-between px-4">
      <div className="d-flex align-items-center gap-3">
        <button className="btn border-0 d-lg-none fs-4" onClick={onMenuClick}>
          <i className="bi bi-list"></i>
        </button>
        <Logo />
      </div>
      <ToggleButtons />
    </header>
  );
}

export default Topbar;
