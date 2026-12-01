import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth";

// Pages inside this route need a logged-in student. Others are sent to /login and returned afterwards.
export default function ProtectedRoute() {
  const { session } = useAuth();
  const location = useLocation();
  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  return <Outlet />;
}
