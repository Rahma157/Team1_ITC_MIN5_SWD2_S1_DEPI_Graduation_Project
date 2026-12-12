import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar.jsx";
import Topbar from "../components/Topbar.jsx";
import { patientMenu } from "../routes/patientRoutes.jsx";
import { doctorMenu } from "../routes/doctorRoutes.jsx";
import { adminMenu } from "../routes/adminRoutes.jsx";

const menus = { patient: patientMenu, doctor: doctorMenu, admin: adminMenu };

function DashboardLayout({ role }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Sidebar menu={menus[role]} open={open} onClose={() => setOpen(false)} />
      <div className="app-main">
        <Topbar onMenuClick={() => setOpen(!open)} />
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </>
  );
}

export default DashboardLayout;
