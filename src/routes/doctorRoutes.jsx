import DoctorHome from "../pages/doctor/DoctorHome.jsx";
import Appointments from "../pages/doctor/Appointments.jsx";
import Patients from "../pages/doctor/Patients.jsx";
import PatientDetails from "../pages/doctor/PatientDetails.jsx";
import ClinicalNotes from "../pages/doctor/ClinicalNotes.jsx";
import Fhir from "../pages/doctor/Fhir.jsx";
import Prescriptions from "../pages/doctor/Prescriptions.jsx";
import LabResults from "../pages/doctor/LabResults.jsx";
import Notifications from "../pages/doctor/Notifications.jsx";
import Profile from "../pages/doctor/Profile.jsx";
import Messages from "../pages/shared/Messages.jsx";
import AiAssistant from "../pages/shared/AiAssistant.jsx";

export const doctorMenu = [
  { path: "/doctor", label: "menu.home", icon: "bi-grid", end: true },
  { path: "/doctor/appointments", label: "menu.appointments", icon: "bi-calendar3" },
  { path: "/doctor/patients", label: "menu.patients", icon: "bi-people" },
  { path: "/doctor/notes", label: "menu.notes", icon: "bi-clipboard2-pulse" },
  { path: "/doctor/fhir", label: "menu.fhir", icon: "bi-file-earmark-code" },
  { path: "/doctor/prescriptions", label: "menu.prescriptions", icon: "bi-capsule" },
  { path: "/doctor/lab-results", label: "menu.labResults", icon: "bi-beaker" },
  { path: "/doctor/notifications", label: "menu.notifications", icon: "bi-bell" },
  { path: "/doctor/profile", label: "menu.profile", icon: "bi-person" },
  { path: "/doctor/messages", label: "menu.messages", icon: "bi-chat-square" },
  { path: "/doctor/assistant", label: "menu.assistant", icon: "bi-stars" },
];

export const doctorRoutes = [
  { index: true, element: <DoctorHome /> },
  { path: "appointments", element: <Appointments /> },
  { path: "patients", element: <Patients /> },
  { path: "patients/:id", element: <PatientDetails /> },
  { path: "notes", element: <ClinicalNotes /> },
  { path: "fhir", element: <Fhir /> },
  { path: "prescriptions", element: <Prescriptions /> },
  { path: "lab-results", element: <LabResults /> },
  { path: "notifications", element: <Notifications /> },
  { path: "profile", element: <Profile /> },
  { path: "messages", element: <Messages /> },
  { path: "assistant", element: <AiAssistant /> },
];
