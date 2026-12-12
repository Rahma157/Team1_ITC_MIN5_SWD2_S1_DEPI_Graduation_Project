import { Navigate } from "react-router-dom";

// The booking form lives in a modal on the Appointments page; this route just opens it.
function BookAppointment() {
  return <Navigate to="/patient/appointments" replace state={{ openBooking: true }} />;
}

export default BookAppointment;
