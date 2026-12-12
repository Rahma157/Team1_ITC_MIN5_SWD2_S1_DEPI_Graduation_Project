import AdminHome from "../pages/admin/AdminHome.jsx";
import Patients from "../pages/admin/Patients.jsx";
import Doctors from "../pages/admin/Doctors.jsx";
import Appointments from "../pages/admin/Appointments.jsx";
import UsersRoles from "../pages/admin/UsersRoles.jsx";
import Statistics from "../pages/admin/Statistics.jsx";
import ActivityLog from "../pages/admin/ActivityLog.jsx";
import Settings from "../pages/admin/Settings.jsx";

export const adminMenu = [
  { path: "/admin", label: "menu.home", icon: "bi-grid", end: true },
  { path: "/admin/patients", label: "menu.patients", icon: "bi-people" },
  { path: "/admin/doctors", label: "menu.doctors", icon: "bi-person-heart" },
  { path: "/admin/appointments", label: "menu.appointments", icon: "bi-calendar3" },
  { path: "/admin/users", label: "menu.usersRoles", icon: "bi-shield-check" },
  { path: "/admin/statistics", label: "menu.statistics", icon: "bi-bar-chart" },
  { path: "/admin/activity", label: "menu.activity", icon: "bi-clock-history" },
  { path: "/admin/settings", label: "menu.settings", icon: "bi-gear" },
];

export const adminRoutes = [
  { index: true, element: <AdminHome /> },
  { path: "patients", element: <Patients /> },
  { path: "doctors", element: <Doctors /> },
  { path: "appointments", element: <Appointments /> },
  { path: "users", element: <UsersRoles /> },
  { path: "statistics", element: <Statistics /> },
  { path: "activity", element: <ActivityLog /> },
  { path: "settings", element: <Settings /> },
];
