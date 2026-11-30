import React from "react";
import useAuth from "../../features/auth/hooks/useAuth";
import { Navigate, Outlet } from "react-router";

const ProtectedMainLayout = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }
  if (!user) {
    return <Navigate to={'/'}/>
  }

  return <Outlet />;
};

export default ProtectedMainLayout;
