import { createRoot } from "react-dom/client";
import "./index.css";
import AppRoutes from "./app/routes/AppRoutes.jsx";
import AuthProvider from "./context/AuthProvider.jsx";
import SongProvider from "./context/SongProvider.jsx";

createRoot(document.getElementById("root")).render(
  <AuthProvider>
    <SongProvider>
      <AppRoutes />
    </SongProvider>
  </AuthProvider>,
);
