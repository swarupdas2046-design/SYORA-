import { Navigate, Outlet, useLocation } from "react-router";
import useAuth from "../../features/auth/hooks/useAuth";

/**
 * Guards all authenticated SYORA application routes (including Documentation).
 * If a visitor is not signed in, redirects to `/login` while preserving the
 * originally requested URL in router state so they return seamlessly after login.
 */
const ProtectedMainLayout = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F5EF] text-[#20251F]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#314C3B] border-t-transparent" />
          <p className="text-sm font-medium text-[#73856A]">Loading SYORA…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export default ProtectedMainLayout;
