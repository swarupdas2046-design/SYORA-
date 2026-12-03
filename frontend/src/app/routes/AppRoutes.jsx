import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router";

const Login = lazy(() => import("../../features/auth/pages/Login"));
const Register = lazy(() => import("../../features/auth/pages/Register"));
const ForgotPassword = lazy(() => import("../../features/auth/pages/ForgotPassword"));
const AuthLayouts = lazy(() => import("../layouts/AuthLayouts"));
const ProtectedMainLayout = lazy(() => import("../layouts/ProtectedMainLayout"));
const ProtectedAuthLayout = lazy(() => import("../layouts/ProtectedAuthLayout"));
const AppShell = lazy(() => import("../../components/AppShell"));

const Home = lazy(() => import("../../features/home/pages/Home"));
const Explore = lazy(() => import("../../features/explore/pages/Explore"));
const Detect = lazy(() => import("../../features/Expression/pages/Detect"));
const Journal = lazy(() => import("../../features/journal/pages/Journal"));
const Favorites = lazy(() => import("../../features/favorites/pages/Favorites"));
const Docs = lazy(() => import("../../features/docs/pages/Docs"));
const Profile = lazy(() => import("../../features/profile/pages/Profile"));

const RouteFallback = () => (
  <div className="flex min-h-[50vh] items-center justify-center bg-[#F7F5EF] text-sm font-medium text-[#73856A]">
    Loading SYORA…
  </div>
);

/**
 * Central application router enforcing mandatory authentication across all
 * SYORA feature routes (including Documentation) while preserving intended
 * destination redirects.
 */
const AppRoutes = () => {
  const router = createBrowserRouter([
    {
      element: <ProtectedAuthLayout />,
      children: [
        {
          element: <AuthLayouts />,
          children: [
            { path: "/login", element: <Login /> },
            { path: "/register", element: <Register /> },
            { path: "/forgot-password", element: <ForgotPassword /> },
          ],
        },
      ],
    },
    {
      element: <ProtectedMainLayout />,
      children: [
        {
          element: <AppShell />,
          children: [
            { path: "/", element: <Navigate to="/home" replace /> },
            { path: "/dashboard", element: <Navigate to="/home" replace /> },
            { path: "/home", element: <Home /> },
            { path: "/explore", element: <Explore /> },
            { path: "/detect", element: <Detect /> },
            { path: "/journal", element: <Journal /> },
            { path: "/favorites", element: <Favorites /> },
            { path: "/docs", element: <Docs /> },
            { path: "/profile", element: <Profile /> },
            { path: "/settings", element: <Profile /> },
          ],
        },
      ],
    },
    {
      path: "*",
      element: <Navigate to="/home" replace />,
    },
  ]);

  return (
    <Suspense fallback={<RouteFallback />}>
      <RouterProvider router={router} />
    </Suspense>
  );
};

export default AppRoutes;
