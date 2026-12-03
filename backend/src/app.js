import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import authRouter from "./routes/auth.route.js";
import songRouter from "./routes/song.route.js";
import musicRouter from "./routes/music.route.js";
import preferencesRouter from "./routes/preferences.route.js";
import favoritesRouter from "./routes/favorites.route.js";
import feedbackRouter from "./routes/feedback.route.js";
import journalRouter from "./routes/journal.route.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicPath = path.join(__dirname, "..", "public");

const app = express();

// Trust Render / reverse-proxy headers so secure cookies work over HTTPS
app.set("trust proxy", 1);

// Parse JSON, URL-encoded bodies, and HttpOnly auth cookies
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

// Serve built React frontend static files before API CORS restrictions
if (fs.existsSync(publicPath)) {
  app.use(express.static(publicPath));
}

const allowedOrigins = [
  ...(process.env.FRONTEND_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((o) => o.trim()),
  process.env.RENDER_EXTERNAL_URL?.trim(),
].filter(Boolean);

app.use(
  cors((req, callback) => {
    const origin = req.header("Origin");
    // Allow requests without an Origin header (curl, server-to-server)
    if (!origin) {
      return callback(null, { origin: true, credentials: true });
    }

    // Always allow same-origin requests (e.g. Vite module scripts & API calls on localhost:3000 or Render)
    try {
      const originHost = new URL(origin).host;
      if (originHost && originHost === req.get("host")) {
        return callback(null, { origin: true, credentials: true });
      }
    } catch {
      // Malformed Origin header handled below
    }

    if (allowedOrigins.includes(origin)) {
      return callback(null, { origin: true, credentials: true });
    }

    return callback(null, { origin: false });
  })
);

// Lightweight health check (never exposes secrets)
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: true,
    service: "SYORA Backend API",
    jamendoConfigured: Boolean(process.env.JAMENDO_CLIENT_ID),
  });
});

// Authentication & profile routes
app.use("/api/auth", authRouter);

// Preserved legacy song route for backward compatibility
app.use("/api/song", songRouter);

// Primary Jamendo-backed music & recommendation routes
app.use("/api/music", musicRouter);

// User personalization, favorites, feedback, and Vibe Journal routes
app.use("/api/preferences", preferencesRouter);
app.use("/api/favorites", favoritesRouter);
app.use("/api/feedback", feedbackRouter);
app.use("/api/journal", journalRouter);

// Express 5 SPA fallback: return JSON 404 for unknown /api routes,
// and serve index.html for all client-side React Router paths.
if (fs.existsSync(publicPath)) {
  app.get("/{*splat}", (req, res, next) => {
    if (req.path.startsWith("/api")) {
      return res.status(404).json({
        status: false,
        error: "API endpoint not found",
      });
    }
    res.sendFile(path.join(publicPath, "index.html"), (err) => {
      if (err) next(err);
    });
  });
}

// Centralized error handler — hides stack traces and internal secrets from clients
app.use((err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const message =
    statusCode >= 500 && !err.statusCode
      ? "An unexpected server error occurred. Please try again."
      : err.message || "Request failed";

  res.status(statusCode).json({
    status: false,
    error: message,
  });
});

export default app;
