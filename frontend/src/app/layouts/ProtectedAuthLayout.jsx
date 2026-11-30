import useAuth from "../../features/auth/hooks/useAuth";
import { Navigate, Outlet } from "react-router";

const ProtectedAuthLayout = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  // Agar user already logged-in hai, toh login/register page mat dikhao
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default ProtectedAuthLayout;
