import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function ProtectedRoute({ role, children }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;

  if (!user) return <Navigate to={"/login/" + role} />;
  if (user.role !== role) return <Navigate to={"/" + user.role} />;

  return children;
}

export default ProtectedRoute;
