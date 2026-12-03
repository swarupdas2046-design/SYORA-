# SYORA

### *Feel Your Mood. Find Your Music.*

**SYORA** is an AI-powered, emotion-aware music discovery platform that combines local browser facial-expression estimation, user-confirmed mood selection, Personal Music DNA preferences, and real independent music streaming powered by the **Jamendo API v3.0**.

---

## Core Philosophy

- **Expression estimates are never treated as objective emotional truth.** Facial detection proposes an estimated expression, and **Vibe Check** always asks the user to confirm or manually select their mood before recommendations run.
- **No medical or psychological claims.** Vibe Journal and Session Recap summarize only user-confirmed moods and actual listening history.
- **Privacy first.** `@mediapipe/tasks-vision` runs locally in the user's browser. Camera frames are never saved or uploaded to the server, and camera tracks stop automatically when leaving `/detect`.

---

## Key Features

- **Authentication & Protected Routes** (`/login`, `/register`, `/forgot-password`): bcrypt password hashing, HttpOnly JWT cookies, Remember Me (30-day session), Redis/MongoDB logout token blacklisting, and preserved destination redirects across all routes including Documentation.
- **Home Dashboard** (`/home`): Personalized greeting, Quick Listening Modes (*Focus*, *Chill*, *Workout*, *Sleep*), real Jamendo Mood-Based Playlists, Recommended For You, Recently Played, Trending Tracks, New Discoveries, and Genre shortcuts.
- **Explore Music** (`/explore`): Search Jamendo tracks with multi-facet filters (Genre, Language, Mood, Jamendo Speed/Energy), pagination, **Surprise Me** unexpected discovery, Trending Now, New Releases, and Artist discovery.
- **Face Detection, Vibe Check & MoodShift** (`/detect`): Preserved MediaPipe FaceLandmarker expression estimator with camera permission/error/low-light/multi-face handling, Vibe Check confirmation, **Match My Mood** vs **Change My Mood** (gradual Jamendo speed-tier progressions), and **Vibe Intensity (0–100)**.
- **Transparent Recommendation Engine & "Why This Song?"**: Rule-based scoring across Mood (40), Genre (20), Language (15), Energy (20), and Positive Feedback (5), with missing metadata never penalized and exact matched factors shown on demand.
- **Persistent Music Player**: Dark docked player bar + expandable Listening Studio with Up Next queue, Play/Pause, Seek, Shuffle, Repeat, Volume, Playback Speed, Like/Dislike/Favorite controls, and automatic stream-refresh recovery.
- **Favorites & Feedback** (`/favorites`): Stores Jamendo track ID references in MongoDB and resolves fresh metadata & streaming URLs from Jamendo. Skips are logged neutrally and never treated as dislikes.
- **Vibe Journal & Session Recap** (`/journal`): Persisted listening time, tracks played, favourite genre, listening sessions, Mon–Sun confirmed mood cadence chart, timeline, genre distribution, and Session Recap summary.
- **Documentation Website** (`/docs`): 22-section product & developer guide with interactive 8-step workflow pipeline, breadcrumbs, Quick Jump TOC, and Previous/Next navigation.
- **Profile & Personal Music DNA** (`/profile`, `/settings`): Editable display profile, preferred languages, favourite genres, favourite artists, styles, and baseline energy preference.

---

## Technology Stack

- **Frontend:** React 19, Vite 7, Tailwind CSS v4, React Router, React Hook Form, Axios, MediaPipe (`@mediapipe/tasks-vision`), React Toastify
- **Backend:** Node.js, Express 5, Mongoose (MongoDB), ioredis (Redis), bcrypt, jsonwebtoken, cookie-parser, dotenv
- **Music Provider:** Jamendo API v3.0 (`/v3.0/tracks/`)

---

## Architecture Overview

```
Browser (React + MediaPipe FaceLandmarker)
   │  HttpOnly Cookie Auth + REST JSON
   ▼
Express Backend (/api/auth, /api/music, /api/preferences, /api/favorites, /api/feedback, /api/journal)
   ├──► MongoDB (Users, UserPreferences, Favorites, UserFeedback, MoodEntries, ListeningSessions)
   ├──► Redis (JWT logout blacklist with MongoDB fallback)
   └──► Jamendo API v3.0 (Server-side Client ID; normalizes tracks, verifies stream & CC licence URLs)
```

---

## Setup Instructions

### 1. Prerequisites

- Node.js 20+
- MongoDB connection string (`MONGO_URI`)
- Redis instance (`REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`)
- Jamendo Developer Client ID (`JAMENDO_CLIENT_ID`)

### 2. Configure Environment Variables

Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`, then fill in your local credentials.

> **Security Note:** Never commit `.env` files or paste `JAMENDO_CLIENT_ID`, `JWT_SECRET`, or database credentials into source control. `backend/.env` is excluded via `.gitignore`.

Required `backend/.env` keys:

- `PORT` (e.g. `3000`)
- `MONGO_URI`
- `JWT_SECRET`
- `JAMENDO_CLIENT_ID`
- `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`
- Optional: `FRONTEND_ORIGIN` (defaults to `http://localhost:5173`), `SMTP_HOST` / `SMTP_USER` / `SMTP_PASS`

### 3. Install & Run

```bash
# Terminal 1 — Backend
cd backend
npm install
npm run dev

# Terminal 2 — Frontend
cd frontend
npm install
npm run dev
```

---

## Jamendo Attribution & Licensing

All catalog tracks streamed in SYORA are provided by **Jamendo** (`https://api.jamendo.com/v3.0/tracks/`) and created by independent artists under individual **Creative Commons** licences.

- Every track displays the artist name, Jamendo provider attribution, a direct link to the Jamendo track page (`shareurl`), and its Creative Commons licence link (`license_ccurl`).
- SYORA streams audio exclusively via Jamendo's permitted `audio` streaming URL. Unauthorized downloads, offline audio caching, or commercial monetization are not implemented.
- Tracks missing a streaming URL or verifiable licence URL are excluded from playback.
