import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/common/Loader";
import AuthLayout from "../components/auth/AuthLayout";

function PublicRoute() {
  const { admin, isLoading } = useAuth();

  if (isLoading) return <Loader fullScreen />;
  if (admin) return <Navigate to="/admin/dashboard" replace />;

  return (
    <AuthLayout>
      <Outlet />
    </AuthLayout>
  );
}

export default PublicRoute;
