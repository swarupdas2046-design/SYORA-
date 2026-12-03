import { createRoot } from "react-dom/client";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./index.css";
import AppRoutes from "./app/routes/AppRoutes.jsx";
import AuthProvider from "./context/AuthProvider.jsx";
import SongProvider from "./context/SongProvider.jsx";

createRoot(document.getElementById("root")).render(
  <AuthProvider>
    <SongProvider>
      <AppRoutes />
      <ToastContainer
        position="top-right"
        autoClose={2600}
        hideProgressBar
        theme="light"
      />
    </SongProvider>
  </AuthProvider>
);
