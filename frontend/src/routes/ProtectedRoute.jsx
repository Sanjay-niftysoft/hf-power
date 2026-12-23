import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/common/Loader";

function ProtectedRoute() {
  const { admin, isLoading } = useAuth();

  if (isLoading) return <Loader fullScreen />;
  if (!admin) return <Navigate to="/admin/login" replace />;

  return <Outlet />;
}

export default ProtectedRoute;
