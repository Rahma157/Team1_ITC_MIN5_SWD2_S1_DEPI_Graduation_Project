import { Routes, Route, Navigate } from "react-router-dom";
import Landing from "./pages/public/Landing.jsx";
import RoleSelect from "./pages/public/RoleSelect.jsx";
import Login from "./pages/public/Login.jsx";
import Register from "./pages/public/Register.jsx";
import ForgotPassword from "./pages/public/ForgotPassword.jsx";
import DashboardLayout from "./layouts/DashboardLayout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { patientRoutes } from "./routes/patientRoutes.jsx";
import { doctorRoutes } from "./routes/doctorRoutes.jsx";
import { adminRoutes } from "./routes/adminRoutes.jsx";

const roleRoutes = { patient: patientRoutes, doctor: doctorRoutes, admin: adminRoutes };

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/roles" element={<RoleSelect />} />
      <Route path="/login/:role" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      {Object.keys(roleRoutes).map((role) => (
        <Route
          key={role}
          path={"/" + role}
          element={
            <ProtectedRoute role={role}>
              <DashboardLayout role={role} />
            </ProtectedRoute>
          }
        >
          {roleRoutes[role].map((r) => (
            <Route key={r.path || "index"} {...r} />
          ))}
        </Route>
      ))}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
