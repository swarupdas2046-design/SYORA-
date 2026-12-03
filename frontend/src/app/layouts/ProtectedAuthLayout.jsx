import { Navigate, Outlet, useLocation } from "react-router";
import useAuth from "../../features/auth/hooks/useAuth";

/**
 * Prevents already-authenticated users from seeing login/register screens.
 * Redirects to their original intended destination if present, or `/home`.
 */
const ProtectedAuthLayout = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F5EF] text-[#20251F]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#314C3B] border-t-transparent" />
      </div>
    );
  }

  if (user) {
    const destination = location.state?.from?.pathname
      ? `${location.state.from.pathname}${location.state.from.search || ""}`
      : "/home";
    return <Navigate to={destination} replace />;
  }

  return <Outlet />;
};

export default ProtectedAuthLayout;
