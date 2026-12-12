import PatientHome from "../pages/patient/PatientHome.jsx";
import Appointments from "../pages/patient/Appointments.jsx";
import BookAppointment from "../pages/patient/BookAppointment.jsx";
import MedicalHistory from "../pages/patient/MedicalHistory.jsx";
import Fhir from "../pages/patient/Fhir.jsx";
import LabResults from "../pages/patient/LabResults.jsx";
import Medications from "../pages/patient/Medications.jsx";
import Doctors from "../pages/patient/Doctors.jsx";
import Notifications from "../pages/patient/Notifications.jsx";
import Profile from "../pages/patient/Profile.jsx";
import Messages from "../pages/shared/Messages.jsx";
import AiAssistant from "../pages/shared/AiAssistant.jsx";

export const patientMenu = [
  { path: "/patient", label: "menu.home", icon: "bi-grid", end: true },
  { path: "/patient/appointments", label: "menu.appointments", icon: "bi-calendar3" },
  { path: "/patient/history", label: "menu.history", icon: "bi-file-earmark-medical" },
  { path: "/patient/fhir", label: "menu.fhir", icon: "bi-file-earmark-code" },
  { path: "/patient/lab-results", label: "menu.labResults", icon: "bi-beaker" },
  { path: "/patient/medications", label: "menu.medications", icon: "bi-capsule" },
  { path: "/patient/doctors", label: "menu.doctors", icon: "bi-person-heart" },
  { path: "/patient/notifications", label: "menu.notifications", icon: "bi-bell" },
  { path: "/patient/profile", label: "menu.profile", icon: "bi-person" },
  { path: "/patient/messages", label: "menu.messages", icon: "bi-chat-square" },
  { path: "/patient/assistant", label: "menu.assistant", icon: "bi-stars" },
];

export const patientRoutes = [
  { index: true, element: <PatientHome /> },
  { path: "appointments", element: <Appointments /> },
  { path: "appointments/new", element: <BookAppointment /> },
  { path: "history", element: <MedicalHistory /> },
  { path: "fhir", element: <Fhir /> },
  { path: "lab-results", element: <LabResults /> },
  { path: "medications", element: <Medications /> },
  { path: "doctors", element: <Doctors /> },
  { path: "notifications", element: <Notifications /> },
  { path: "profile", element: <Profile /> },
  { path: "messages", element: <Messages /> },
  { path: "assistant", element: <AiAssistant /> },
];
