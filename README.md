<div align="center">

<img src="./frontend/public/apple-touch-icon.png" alt="SYORA Emblem" width="96" height="96" />

# SYORA

### **Feel Your Mood. Find Your Music.**

An AI-powered, facial-expression-aware music discovery and streaming platform built with React, Node.js, Express 5, MongoDB, Redis, MediaPipe, and Jamendo API v3.0.

[![React](https://img.shields.io/badge/React-19.2-314C3B?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7.2-314C3B?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-314C3B?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-ESM-20251F?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.3-20251F?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-314C3B?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Redis](https://img.shields.io/badge/Redis-ioredis_6-C18B54?style=flat-square&logo=redis&logoColor=white)](https://redis.io/)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-FaceLandmarker-73856A?style=flat-square)](https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker)
[![Jamendo](https://img.shields.io/badge/Music-Jamendo_API_v3.0-C18B54?style=flat-square)](https://developer.jamendo.com/v3.0/docs)

</div>

---

## Table of Contents

- [Project Overview](#project-overview)
- [Project Features](#project-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Folder Structure](#project-folder-structure)
- [Local Setup and Cloning Guide](#local-setup-and-cloning-guide)
- [Environment Variables and Security](#environment-variables-and-security)
- [Music Provider and Recommendation Flow](#music-provider-and-recommendation-flow)
- [API Documentation](#api-documentation)
- [Database Design](#database-design)
- [Application Workflows](#application-workflows)
- [Visual Assets and Screenshots](#visual-assets-and-screenshots)
- [Deployment Guide](#deployment-guide)
- [Troubleshooting](#troubleshooting)
- [Contributing and Development Guidelines](#contributing-and-development-guidelines)
- [License and Acknowledgements](#license-and-acknowledgements)

---

## Project Overview

**SYORA** is a full-stack emotion-aware music discovery platform that pairs browser-based facial-expression estimation with explicit user mood confirmation, personal music preferences, and independent Creative Commons music streaming from **Jamendo**.

### Product Philosophy & Design Principles

- **Expression Estimates, Not Clinical Truth:** SYORA uses MediaPipe `FaceLandmarker` blendshapes inside the user's browser solely to estimate visible facial cues (`happy`, `sad`, `surprised`, `neutral`). It does not claim to diagnose internal emotional states or make medical or psychological claims.
- **User Authority First:** After detection, **Vibe Check** always asks the user to confirm or manually override their mood (`happy`, `sad`, `calm`, `neutral`, `energetic`, `surprised`), or skip camera detection altogether.
- **Transparent Rule-Based Curation:** Recommendations are scored deterministically from confirmed mood, Personal Music DNA preferences, Vibe Intensity heuristics, Listening Modes, and explicit feedback—never fabricated or hidden behind opaque black-box scoring.
- **Privacy & Provider Compliance:** Webcam frames never leave the browser. The Jamendo Client ID remains strictly on the backend, and audio streams exclusively through Jamendo's permitted streaming URLs with artist and Creative Commons licence attribution.

### Brand Visual Identity

| Role | Color Name | Hex |
| --- | --- | --- |
| Primary Background | Warm Ivory | `#F7F5EF` |
| Secondary Surface | Soft Sand | `#EEEAE0` |
| Primary Action | Forest Green | `#314C3B` |
| Typography | Deep Charcoal | `#20251F` |
| Muted Text | Moss Green | `#73856A` |
| Highlight Accent | Muted Amber | `#C18B54` |

---

## Project Features

### Authentication & Session Security
- **Account Lifecycle:** User registration (`/register`), login (`/login`), logout, and password recovery availability check (`/forgot-password`).
- **Session Persistence:** `bcrypt` password hashing, `HttpOnly` JWT cookies (`1d` default or `30d` with *Remember Me*), and logout token blacklisting via Redis with automatic MongoDB fallback.
- **Route Protection:** Every application page—including Documentation (`/docs`)—is protected by [`ProtectedMainLayout.jsx`](./frontend/src/app/layouts/ProtectedMainLayout.jsx), preserving intended URLs so unauthenticated visitors return to their requested page after login.

### Facial Expression & Mood Experience (`/detect`)
- **Explicit Camera Consent:** Webcam access starts only after clicking **Enable Camera** and shuts down automatically when leaving `/detect` or stopping the preview.
- **Local MediaPipe Inference:** Estimates facial expressions using `@mediapipe/tasks-vision` `FaceLandmarker` with `outputFaceBlendshapes: true`, plus handling for denied permissions, unavailable hardware, no face, multiple faces, and low-light warnings.
- **Vibe Check:** Separates `predictedExpression` from user-selected `confirmedMood`, allowing users to confirm, adjust, or continue manually without a camera.
- **MoodShift & Vibe Intensity:** Supports **Match My Mood** and **Change My Mood** (*More energetic*, *More relaxed*, *More cheerful*, *More focused*) alongside a `0–100` **Vibe Intensity** slider (*Relaxed*, *Balanced*, *Energetic*).

### Music Discovery & Home (`/home`, `/explore`)
- **Personalized Home Dashboard:** Time-of-day greeting, Quick Listening Modes (*Focus*, *Chill*, *Workout*, *Sleep*), real Jamendo Mood-Based Playlists (*Feel Good*, *Slow Mornings*, *Deep Focus*, *Late Night Lo-fi*, *Energy Boost*), Recommended For You, Recently Played, Trending Tracks, New Discoveries, and Genre shortcuts.
- **Explore Music:** Multi-facet Jamendo search with keyword, genre, language, mood, Jamendo `speed`, and artist filters, pagination (*Load more*), Popular Artists, Playlist Spotlights, and **Surprise Me** discovery (avoiding recently played and disliked tracks).

### Personalization & Listening Experience (`/favorites`, `/journal`, `/profile`, `/docs`)
- **Personal Music DNA (`/profile`, `/settings`):** Persists preferred languages, favourite genres, favourite artists, preferred styles, and baseline energy level in MongoDB, plus editable display name, listener tagline, and bio.
- **Why This Song?:** Modal on recommendation cards explaining the exact matched scoring factors and metadata transparency (`speed`, `language`, `genreTags`).
- **Favorites & Feedback:** Saves Jamendo track ID references in MongoDB and batch-resolves fresh metadata and streaming URLs on load. Records `like`, `dislike`, and `skip` actions (skips are logged neutrally and never treated as dislikes).
- **Persistent Music Player:** Docked dark bottom bar across authenticated pages plus an expandable Listening Studio with Up Next queue, Play/Pause, Seek, Previous/Next, Shuffle, Repeat (`off` / `all` / `one`), Volume, Mute, Playback Speed, Jamendo attribution links, and one-time automatic expired-stream recovery.
- **Vibe Journal & Session Recap (`/journal`):** Timeframe filtering (`This Week`, `This Month`, `All Time`), total listening time, tracks played, favourite genre, listening sessions count, weekly confirmed-mood cadence chart, mood timeline, genre distribution, most played/recently played lists, and integrated Session Recap.
- **Built-in Documentation (`/docs`):** 22-section interactive guide with left navigation, breadcrumbs, Quick Jump links, an interactive 8-stage workflow diagram, and Previous/Next navigation.

---

## Technology Stack

### Frontend
| Technology | Version (`package.json`) | Role in SYORA |
| --- | --- | --- |
| React & React DOM | `^19.2.0` | Component UI and global context state |
| Vite | `^7.2.4` | Development server and production bundling |
| Tailwind CSS (`@tailwindcss/vite`) | `^4.3.5` | Design tokens, responsive layouts, custom slider styles |
| React Router | `^8.5.3` | Client-side routing and auth redirect guards |
| React Hook Form | `^7.92.0` | Login, registration, and password recovery validation |
| Axios | `^1.21.1` | Credentialed (`withCredentials: true`) API requests |
| MediaPipe Tasks Vision | `^1.2.3` | Browser-local `FaceLandmarker` facial blendshape analysis |
| React Toastify | `^11.2.0` | Non-blocking user feedback notifications |

### Backend
| Technology | Version (`package.json`) | Role in SYORA |
| --- | --- | --- |
| Node.js (ES Modules) | ESM (`"type": "module"`) | Server runtime |
| Express | `^5.3.0` | REST API routing, middleware, static SPA serving |
| jsonwebtoken | `^9.0.3` | Signed JWT generation and verification |
| bcrypt | `^6.0.0` | Password hashing and verification |
| cookie-parser | `^1.4.7` | Parsing `HttpOnly` auth cookies |
| cors | `^2.8.6` | Origin validation for dev & single-server production |
| dotenv | `^18.0.10` | Loading environment variables from `.env` |
| multer & node-id3 | `^2.5.0` / `^0.2.9` | Preserved legacy MP3 upload & ID3 tag parsing (`/api/song`) |

### Database & Caching
| Technology | Version (`package.json`) | Role in SYORA |
| --- | --- | --- |
| MongoDB (`mongoose`) | `^9.13.0` | Persistence for users, preferences, favorites, feedback, moods, sessions |
| Redis (`ioredis`) | `^6.1.0` | Fast JWT blacklist storage on logout (with MongoDB fallback) |

### External Integrations
| Service | Usage |
| --- | --- |
| **Jamendo API v3.0** | Primary external music catalogue and permitted MP3 streaming source (`GET https://api.jamendo.com/v3.0/tracks/`) |
| **ImageKit (`imagekit ^6.0.0`)** | Preserved storage service used by the legacy `/api/song` upload endpoint |

### Development Tools
- **ESLint (`^9.39.1`)** with `@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, and `globals`
- **nodemon** (invoked via `npx nodemon server.js` in `backend` `dev` script)
- **Built-in Backend Integration Test (`backend/tests/verifyBackend.js`)** executed via `npm test`

---

## System Architecture

### Full-Stack Architecture Diagram

```mermaid
flowchart LR
    U["User (Browser)"] -->|"Camera frames (local only)"| MP["MediaPipe FaceLandmarker\n(Client-Side)"]
    U -->|"React UI + Persistent Player"| FE["React 19 Frontend\n(Axios withCredentials)"]
    FE -->|"REST JSON + HttpOnly Cookie\n(/api/*)"| EX["Express 5 Backend\n(app.js)"]

    subgraph BE ["Backend Services (Node.js)"]
        AUTH["Auth & Profile\n(JWT + bcrypt)"]
        REC["Rule-Based\nRecommendation Engine"]
        JAM["Jamendo Adapter\n(Server-Side Client ID)"]
        DATA["Preferences, Favorites,\nFeedback & Journal"]
    end

    EX --> AUTH
    EX --> REC
    EX --> DATA
    REC --> JAM

    AUTH -->|"Blacklist JWT"| RD["Redis (ioredis)\n+ MongoDB Fallback"]
    AUTH --> MDB["MongoDB\n(Mongoose)"]
    DATA --> MDB
    JAM -->|"HTTPS GET /v3.0/tracks/\n(External API)"| JAPI["Jamendo API v3.0"]
    JAPI -.->|"Permitted audio stream URLs"| FE
```

### Layer Responsibilities

1. **Client Presentation & Vision Layer (`frontend/src/`)**
   - Renders Warm Minimalism pages, enforces route guards, manages global playback (`SongProvider`) and auth state (`AuthProvider`), and runs MediaPipe `FaceLandmarker` purely in browser memory.
2. **Express API & Static Host Layer (`backend/src/app.js`, `routes/`, `controllers/`, `middlewares/`)**
   - Validates requests, authenticates cookies (`authMiddleware`), serves `/api/*` endpoints, and—when `backend/public/` is populated—serves the built React SPA with an Express 5 `/{*splat}` fallback.
3. **Domain & Provider Services (`backend/src/services/`)**
   - `jamendo.service.js` isolates all Jamendo API v3.0 calls, keeps `JAMENDO_CLIENT_ID` private on the server, filters out tracks missing `audio` or `license_ccurl`, and maintains a short-lived 90-second in-memory catalog cache.
   - `recommendation.service.js` executes transparent scoring, MoodShift speed-tier progressions, and "Why This Song?" factor explanations.
4. **Persistence Layer (`backend/src/models/`, `backend/src/config/`)**
   - MongoDB stores user accounts, Personal Music DNA, Jamendo track ID references for favorites/history, feedback events, mood logs, and listening sessions. Redis stores logged-out JWTs for fast revocation.

### Music Recommendation Workflow

```mermaid
flowchart TD
    A["User opens Face Detection (/detect)"] --> B{"Camera Enabled?"}
    B -->|"Yes"| C["MediaPipe FaceLandmarker\nestimates visible expression"]
    B -->|"Skip Camera"| D["Manual Mood Selection"]
    C --> E["Vibe Check:\nUser confirms or overrides mood"]
    D --> E
    E --> F["Select MoodShift (Match / Change)\n& Vibe Intensity (0-100)"]
    F --> G["Backend loads UserPreferences\n& UserFeedback from MongoDB"]
    G --> H["Jamendo Adapter queries\nhttps://api.jamendo.com/v3.0/tracks/"]
    H --> I["Filter tracks with valid\naudio & license_ccurl"]
    I --> J["Score tracks (Mood 40, Genre 20,\nLang 15, Energy 20, Likes 5)"]
    J --> K["Return ranked tracks + Why This Song?\nfactors to React Player"]
    K --> L["Stream permitted Jamendo audio\n& log play to ListeningSession"]
```

---

## Project Folder Structure

```text
SYORA/
├── backend/
│   ├── public/                         # Production React build copied for single-server hosting
│   │   ├── images/
│   │   ├── apple-touch-icon.png
│   │   ├── favicon-16x16.png
│   │   ├── favicon-32x32.png
│   │   ├── favicon.ico
│   │   ├── index.html
│   │   └── vite.svg
│   ├── src/
│   │   ├── config/
│   │   │   ├── cache.js                # ioredis client + MongoDB blacklist fallback helpers
│   │   │   └── database.js             # Mongoose MongoDB connection setup
│   │   ├── controllers/
│   │   │   ├── auth.controller.js      # Register, login, profile, forgot-password, logout handlers
│   │   │   ├── music.controller.js     # Jamendo search, recommendations, trending, playlists, surprise
│   │   │   ├── song.controller.js      # Legacy upload/get song handlers (/api/song)
│   │   │   └── userData.controller.js  # Preferences, favorites, feedback, journal, session recap
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js      # HttpOnly JWT verification & blacklist check
│   │   │   └── upload.middleware.js    # Multer memory upload config (legacy /api/song)
│   │   ├── models/
│   │   │   ├── auth.model.js           # User accounts (Auths collection)
│   │   │   ├── blacklisted.model.js    # Blacklisted JWT fallback collection
│   │   │   ├── favorite.model.js       # Saved Jamendo track ID references per user
│   │   │   ├── feedback.model.js       # Like, dislike, and neutral skip records
│   │   │   ├── listeningSession.model.js # Listening session telemetry & recap records
│   │   │   ├── moodEntry.model.js      # Separate predictedExpression & confirmedMood logs
│   │   │   ├── preference.model.js     # Personal Music DNA preferences
│   │   │   └── song.model.js           # Legacy song schema
│   │   ├── routes/
│   │   │   ├── auth.route.js
│   │   │   ├── favorites.route.js
│   │   │   ├── feedback.route.js
│   │   │   ├── journal.route.js
│   │   │   ├── music.route.js
│   │   │   ├── preferences.route.js
│   │   │   └── song.route.js
│   │   ├── services/
│   │   │   ├── auth.service.js         # Registration, login, profile updates, password reset check
│   │   │   ├── jamendo.service.js      # Jamendo API v3.0 client, normalizer, TTL cache
│   │   │   ├── recommendation.service.js # Rule-based scoring, MoodShift, Vibe Intensity, Modes
│   │   │   └── storage.service.js      # Legacy ImageKit upload helper
│   │   ├── utils/
│   │   │   ├── apiError.js
│   │   │   ├── apiResponse.js
│   │   │   ├── asyncHandler.js
│   │   │   └── token.js                # JWT generator (1d / 30d)
│   │   └── app.js                      # Express 5 app, CORS, API routes, static SPA fallback
│   ├── tests/
│   │   └── verifyBackend.js            # End-to-end integration test suite (npm test)
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js                       # Entry point connecting MongoDB and starting HTTP server
│
├── frontend/
│   ├── public/
│   │   ├── images/
│   │   │   ├── home-hero.jpg
│   │   │   ├── login-hero.jpg
│   │   │   └── Serene S-Wave Music Emblem.png
│   │   ├── apple-touch-icon.png
│   │   ├── favicon-16x16.png
│   │   ├── favicon-32x32.png
│   │   ├── favicon.ico
│   │   └── vite.svg
│   ├── src/
│   │   ├── app/
│   │   │   ├── layouts/
│   │   │   │   ├── AuthLayouts.jsx     # Split-screen auth shell
│   │   │   │   ├── ProtectedAuthLayout.jsx
│   │   │   │   └── ProtectedMainLayout.jsx
│   │   │   └── routes/
│   │   │       └── AppRoutes.jsx       # Route tree enforcing mandatory login
│   │   ├── assets/
│   │   │   └── react.svg
│   │   ├── components/
│   │   │   ├── AppShell.jsx            # Desktop sidebar, top search bar, mobile bottom nav
│   │   │   ├── AttributionBadge.jsx    # Jamendo track & Creative Commons licence links
│   │   │   ├── Icons.jsx               # Inline SVG icon primitives
│   │   │   ├── PlayerBar.jsx           # Persistent docked player + expanded queue studio
│   │   │   ├── SyoraLogo.jsx           # SYORA wordmark and waveform badge
│   │   │   ├── TrackCard.jsx           # Grid & row track cards with feedback/favorite actions
│   │   │   └── WhyThisSongModal.jsx    # Match factor & metadata transparency modal
│   │   ├── context/
│   │   │   ├── authContext.js
│   │   │   ├── AuthProvider.jsx        # User session & Personal Music DNA state
│   │   │   ├── songContext.js
│   │   │   └── SongProvider.jsx        # Global audio playback, queue, favorites, session sync
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   │   ├── hooks/useAuth.jsx
│   │   │   │   ├── pages/ForgotPassword.jsx
│   │   │   │   ├── pages/Login.jsx
│   │   │   │   ├── pages/Register.jsx
│   │   │   │   └── services/Authapi.jsx
│   │   │   ├── docs/
│   │   │   │   ├── data/docsContent.js # 22-section product docs & 8-step pipeline metadata
│   │   │   │   └── pages/Docs.jsx
│   │   │   ├── explore/
│   │   │   │   └── pages/Explore.jsx
│   │   │   ├── Expression/
│   │   │   │   ├── components/FaceExpression.jsx
│   │   │   │   ├── pages/Detect.jsx    # Camera preview, Vibe Check, MoodShift, Vibe Intensity
│   │   │   │   └── utils/utils.jsx     # MediaPipe FaceLandmarker & blendshape classifier
│   │   │   ├── favorites/
│   │   │   │   └── pages/Favorites.jsx
│   │   │   ├── home/
│   │   │   │   ├── components/Player.jsx # Legacy standalone player component
│   │   │   │   ├── hooks/UseSong.jsx
│   │   │   │   ├── pages/Home.jsx
│   │   │   │   └── services/SongApi.jsx  # Legacy /api/song service
│   │   │   ├── journal/
│   │   │   │   └── pages/Journal.jsx   # Vibe Journal & Session Recap
│   │   │   └── profile/
│   │   │       └── pages/Profile.jsx   # Account profile & Personal Music DNA editor
│   │   ├── services/
│   │   │   ├── apiClient.js            # Shared Axios instance (/api in prod, localhost:3000 in dev)
│   │   │   └── musicApi.js             # Frontend API helpers for music, favorites, journal, prefs
│   │   ├── utils/
│   │   │   └── formatters.js           # Duration formatting helper
│   │   ├── App.jsx                     # Legacy root wrapper (routes enter via AppRoutes.jsx)
│   │   ├── index.css                   # Tailwind v4 theme scale & SYORA design tokens
│   │   └── main.jsx                    # React entry point + ToastContainer
│   ├── .env.example
│   ├── .env.production                 # Sets VITE_API_URL=/api for single-server production builds
│   ├── .gitignore
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

### Key Directory Responsibilities

| Path | Responsibility |
| --- | --- |
| [`backend/src/services/jamendo.service.js`](./backend/src/services/jamendo.service.js) | Queries Jamendo API v3.0, normalizes track metadata, enforces `audio` + `license_ccurl` presence |
| [`backend/src/services/recommendation.service.js`](./backend/src/services/recommendation.service.js) | Rule-based scoring, MoodShift progressions, Vibe Intensity heuristic, Listening Modes |
| [`backend/src/controllers/userData.controller.js`](./backend/src/controllers/userData.controller.js) | CRUD for Music DNA, Favorites, Feedback, Mood Entries, Listening Sessions, Vibe Journal |
| [`frontend/src/features/Expression/utils/utils.jsx`](./frontend/src/features/Expression/utils/utils.jsx) | Local MediaPipe `FaceLandmarker` webcam initialization, low-light check, expression estimation |
| [`frontend/src/context/SongProvider.jsx`](./frontend/src/context/SongProvider.jsx) | Cross-page audio playback, queue state, favorites/feedback sync, expired-stream recovery |
| [`frontend/src/components/AppShell.jsx`](./frontend/src/components/AppShell.jsx) | Responsive authenticated shell (desktop sidebar, global search bar, mobile bottom navigation) |

---

## Local Setup and Cloning Guide

### Prerequisites

- **Git**
- **Node.js** (Node.js 20+ recommended for React 19, Vite 7, Express 5, and native `fetch` used in backend services and tests)
- **npm** (included with Node.js; both `frontend/` and `backend/` use `package-lock.json`)
- **MongoDB** (local instance or MongoDB Atlas cluster)
- **Redis** (local Redis or managed Redis such as Redis Cloud; `cache.js` also falls back to MongoDB for token blacklisting if Redis is unavailable)
- **Jamendo Developer Client ID** (obtainable for free at the [Jamendo Developer Portal](https://devportal.jamendo.com/))

### 1. Clone the Repository

```bash
git clone https://github.com/swarupdas2046-design/SYORA-.git
cd SYORA-
```

### 2. Install Dependencies

There is no root `package.json`; install `backend` and `frontend` separately:

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Configure Environment Variables

Create local `.env` files from the provided templates (never commit `.env` files):

```bash
# Backend environment
cp backend/.env.example backend/.env

# Frontend environment (optional for local dev; defaults to http://localhost:3000/api)
cp frontend/.env.example frontend/.env
```

Fill in `backend/.env` with your MongoDB URI, JWT secret, Redis credentials, and Jamendo Client ID. See [Environment Variables and Security](#environment-variables-and-security) for every key.

### 4. Start the Application (Development Mode)

Run backend and frontend in two separate terminals:

```bash
# Terminal 1 — Start Backend (runs on PORT from backend/.env, e.g. 3000)
cd backend
npm run dev
```

```bash
# Terminal 2 — Start Frontend (runs Vite on http://localhost:5173)
cd frontend
npm run dev
```

Open **`http://localhost:5173`** in your browser.

### 5. First-Time Setup Checklist

1. Clone the repository and install dependencies in both `backend/` and `frontend/`.
2. Populate `backend/.env` (`PORT=3000`, `MONGO_URI`, `JWT_SECRET`, `REDIS_*`, `JAMENDO_CLIENT_ID`).
3. Ensure MongoDB and Redis are reachable from your machine.
4. Start the backend (`npm run dev`) and confirm `Mongodb connect SuccessFully` and `Server is connected to Redis` appear in the terminal.
5. Start the frontend (`npm run dev`) and open `http://localhost:5173`.
6. Create an account on `/register` (accepting the non-commercial & camera privacy notice).
7. Visit `/profile` to save your Personal Music DNA preferences.
8. Open `/explore` to verify live Jamendo search/streaming, and `/detect` to test camera expression estimation or manual mood selection.

---

## Environment Variables and Security

### Backend Variables (`backend/.env`)

| Variable | Description | Required |
| --- | --- | --- |
| `PORT` | Port for Express server (defaults to `5000` in `server.js`; `.env.example` sets `3000` to match frontend dev) | Yes (for local dev on `3000`) |
| `MONGO_URI` | MongoDB connection string | Yes |
| `JWT_SECRET` | Secret key used to sign and verify JWT session cookies | Yes |
| `JAMENDO_CLIENT_ID` | Server-side Jamendo Developer Client ID for `/v3.0/tracks/` | Yes |
| `REDIS_HOST` | Redis server hostname for JWT blacklisting | Recommended |
| `REDIS_PORT` | Redis server port | Recommended |
| `REDIS_PASSWORD` | Redis password | Recommended |
| `FRONTEND_ORIGIN` | Comma-separated allowed CORS origins (defaults to `http://localhost:5173`) | Optional |
| `NODE_ENV` | Set to `production` in hosted HTTPS environments to enforce `secure` cookies | Production |
| `RENDER_EXTERNAL_URL` | Automatically injected by Render; added to CORS allowed origins in `app.js` | Optional |
| `IMAGEKIT_URL_ENDPOINTS` | ImageKit endpoint for legacy `POST /api/song` uploads | Optional (legacy route) |
| `IMAGEKIT_PRIVATE_KEY` | ImageKit private key for legacy `POST /api/song` uploads | Optional (legacy route) |
| `IMAGEKIT_PUBLIC_KEY` | ImageKit public key for legacy `POST /api/song` uploads | Optional (legacy route) |
| `SMTP_HOST` | Outbound SMTP host for password reset email delivery | Optional |
| `SMTP_USER` | Outbound SMTP username | Optional |
| `SMTP_PASS` | Outbound SMTP password | Optional |

### Frontend Variables (`frontend/.env` / `frontend/.env.production`)

| Variable | Description | Required |
| --- | --- | --- |
| `VITE_API_URL` | Backend API base URL. [`frontend/.env.example`](./frontend/.env.example) uses `http://localhost:3000/api` for local dev; [`frontend/.env.production`](./frontend/.env.production) sets `/api` for single-server production builds. | Optional (has automatic fallback in `apiClient.js`) |

### Obtaining Your Own Jamendo Client ID

1. Visit the [Jamendo Developer Portal](https://devportal.jamendo.com/) and sign in or create a developer account.
2. Register a new non-commercial application to generate a **Client ID**.
3. Place the Client ID in `backend/.env` as `JAMENDO_CLIENT_ID=...`.

### Security Practices

- `backend/.env` is excluded from Git via [`backend/.gitignore`](./backend/.gitignore).
- Never put `JAMENDO_CLIENT_ID` in `frontend/` files or `VITE_*` variables.
- [`jamendo.service.js`](./backend/src/services/jamendo.service.js) strips raw Jamendo `headers` (which echo `client_id` in pagination links) before returning data to the frontend.

---

## Music Provider and Recommendation Flow

### How Jamendo Integration Works

1. **Backend-Only Proxy:** All catalogue calls originate from [`jamendo.service.js`](./backend/src/services/jamendo.service.js) to `GET https://api.jamendo.com/v3.0/tracks/` with `format=json`, `audioformat=mp32`, `include=licenses musicinfo`, `imagesize=500`, and a `9000ms` request timeout.
2. **Track Normalization & Filtering:** Each track is normalized into SYORA's internal object (`provider`, `providerName`, `providerTrackId`, `title`, `artist`, `album`, `artworkUrl`, `genreTags`, `moodTags`, `instrumentTags`, `language`, `speed`, `vocalInstrumental`, `acousticElectric`, `duration`, `streamingUrl`, `providerTrackUrl`, `shortUrl`, `licenseUrl`, `licenses`). Missing metadata stays empty rather than fabricated. Any track lacking `audio` or `license_ccurl` is excluded.
3. **Rule-Based Scoring Engine ([`recommendation.service.js`](./backend/src/services/recommendation.service.js)):**
   - **Mood compatibility:** `40` points (matched against `genreTags`, `moodTags`, `instrumentTags`, or mood pace)
   - **Genre compatibility:** `20` points (matched against user's `favoriteGenres`)
   - **Language compatibility:** `15` points (matched against `preferredLanguages`)
   - **Energy / Vibe Intensity compatibility:** `20` points (heuristically mapped from the `0–100` slider to Jamendo's `verylow`–`veryhigh` `speed` field)
   - **Positive feedback:** `5` points (for previously liked tracks; plus `+8` bonus for favourite artists; disliked tracks penalized by `-60`; skipped tracks receive `0` penalty)
   - **Missing-Metadata Fairness:** Scores normalize over the weights whose metadata fields actually exist on each track.
4. **MoodShift & Streaming Compliance:**
   - *Change My Mood* orders tracks across Jamendo `speed` tiers (`verylow` → `low` → `medium` → `high` → `veryhigh` or reverse) and reports honestly when intermediate speed tiers are absent.
   - Playback uses only Jamendo's `audio` streaming URL (never `audiodownload`). MongoDB stores only Jamendo track ID references—never audio files or the catalogue.

### Attribution & Licensing

- **Documentation:** [Jamendo API v3.0 Docs](https://developer.jamendo.com/v3.0/docs)
- **Terms:** [Jamendo Developer Portal](https://devportal.jamendo.com/)
- SYORA is configured for non-commercial student/portfolio usage without advertising or monetization. Every displayed track credits the independent artist, identifies Jamendo as the provider, and links directly to Jamendo's `shareurl` and the track's individual `license_ccurl`. Jamendo is an external music provider, not an official partner of SYORA.

---

## API Documentation

All protected endpoints authenticate via the `HttpOnly` `token` cookie set on login/registration.

### Health Check

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Returns service status and `jamendoConfigured` boolean | Public |

### Authentication & Profile (`/api/auth`)

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Create user account, initialize Music DNA, set JWT cookie | Public |
| `POST` | `/api/auth/login` | Authenticate user (`email`/`password`, optional `rememberMe`) | Public |
| `POST` | `/api/auth/forgot-password` | Check SMTP configuration and prepare reset token if configured | Public |
| `GET` | `/api/auth/get-me` | Retrieve current user profile | Protected |
| `PATCH` | `/api/auth/profile` | Update `name`, `bio`, and `listenerLabel` | Protected |
| `GET` / `POST` | `/api/auth/logout` | Clear auth cookie and blacklist JWT | Public/Cookie |

<details>
<summary>Example: Login & Register Payloads</summary>

```json
// POST /api/auth/register
{
  "name": "Sample Listener",
  "email": "listener@example.com",
  "password": "your_password"
}

// Response (201)
{
  "status": true,
  "message": "User registered successfully",
  "data": {
    "id": "665f...",
    "name": "Sample Listener",
    "email": "listener@example.com",
    "bio": "",
    "listenerLabel": "Mindful Listener"
  }
}
```

</details>

### Music Discovery & Recommendations (`/api/music`)

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/music/search` | Search Jamendo (`q`, `genre`, `lang`, `mood`, `speed`, `artist`, `limit`, `offset`) | Protected |
| `GET` | `/api/music/recommendations` | Scored recommendations (`mood`, `mode`, `shiftDirection`, `vibeIntensity`, `limit`, `offset`) | Protected |
| `GET` | `/api/music/trending` | Popular or newly released (`sort=releasedate`) Jamendo tracks | Protected |
| `GET` | `/api/music/genres` | Supported genre/mode metadata or tracks for `?genre=...` | Protected |
| `GET` | `/api/music/playlists` | Curated mood playlists populated with live Jamendo tracks | Protected |
| `GET` | `/api/music/surprise` | Unexpected track avoiding recent plays and dislikes | Protected |
| `GET` | `/api/music/tracks/:id` | Fresh Jamendo track details & streaming URL by track ID | Protected |
| `POST` | `/api/music/tracks/batch` | Batch-resolve normalized tracks for `{ "ids": ["..."] }` | Protected |

<details>
<summary>Example: GET /api/music/recommendations Response Structure</summary>

```json
{
  "status": true,
  "message": "Recommendations generated successfully",
  "data": {
    "tracks": [
      {
        "provider": "jamendo",
        "providerName": "Jamendo",
        "providerTrackId": "1214935",
        "title": "Example Track",
        "artist": "Example Artist",
        "artworkUrl": "https://usercontent.jamendo.com?...",
        "streamingUrl": "https://prod-1.storage.jamendo.com/?...",
        "providerTrackUrl": "https://www.jamendo.com/track/1214935",
        "licenseUrl": "http://creativecommons.org/licenses/by-nc-sa/3.0/",
        "matchScore": 88,
        "whyThisSong": {
          "summary": "SYORA selected this track because ...",
          "factors": ["Mood: Calm", "Genre: ambient"]
        }
      }
    ],
    "confirmedMood": "calm",
    "vibeIntensity": { "value": 50, "label": "Balanced", "primarySpeed": "medium" },
    "moodShift": { "mode": "match", "label": "Match My Mood" }
  }
}
```

</details>

### Preferences, Favorites, Feedback & Vibe Journal

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/preferences` | Fetch (or auto-initialize) Personal Music DNA | Protected |
| `PUT` | `/api/preferences` | Save languages, genres, artists, styles, `energyLevel` | Protected |
| `GET` | `/api/favorites` | Fetch saved favorite IDs and resolve live Jamendo tracks | Protected |
| `POST` | `/api/favorites` | Save a `providerTrackId` reference to Favorites | Protected |
| `DELETE` | `/api/favorites/:trackId` | Remove a track from Favorites | Protected |
| `GET` | `/api/feedback` | Retrieve user's `likedIds` and `dislikedIds` | Protected |
| `POST` | `/api/feedback` | Record `like`, `dislike`, or neutral `skip` | Protected |
| `GET` | `/api/journal` | Aggregated Vibe Journal metrics (`timeframe=week\|month\|all`) | Protected |
| `POST` | `/api/journal/mood` | Log `predictedExpression` and `confirmedMood` separately | Protected |
| `POST` | `/api/journal/sessions/play` | Append a played track reference to active session | Protected |
| `POST` | `/api/journal/sessions/end` | Close active session and return Session Recap | Protected |

### Preserved Legacy Song Routes (`/api/song`)

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `POST` | `/api/song/` | Upload MP3 (`song` form field) + `mood` to ImageKit & `songs` collection | Public (legacy) |
| `GET` | `/api/song/` | Find one legacy song by `?mood=...` | Public (legacy) |

---

## Database Design

MongoDB stores only user accounts, preferences, session/mood logs, and Jamendo track ID references—never Jamendo's full catalog or MP3 files.

```mermaid
erDiagram
    Auths ||--|| UserPreferences : "has"
    Auths ||--o{ Favorites : "saves"
    Auths ||--o{ UserFeedback : "rates"
    Auths ||--o{ MoodEntries : "confirms"
    Auths ||--o{ ListeningSessions : "records"

    Auths {
        ObjectId _id
        string name
        string email
        string password
        string bio
        string listenerLabel
    }
    UserPreferences {
        ObjectId userId
        string[] preferredLanguages
        string[] favoriteGenres
        string[] favoriteArtists
        string[] preferredStyles
        number energyLevel
        boolean onboardingCompleted
    }
    Favorites {
        ObjectId userId
        string provider
        string providerTrackId
        string artistName
        string moodTag
    }
    UserFeedback {
        ObjectId userId
        string providerTrackId
        string action
        string moodContext
    }
    MoodEntries {
        ObjectId userId
        string predictedExpression
        string confirmedMood
        string source
        string shiftDirection
        number vibeIntensity
    }
    ListeningSessions {
        ObjectId userId
        date startedAt
        date endedAt
        number durationSeconds
        string confirmedMood
        string listeningMode
        array tracksPlayed
    }
```

| Model File | Collection | Purpose |
| --- | --- | --- |
| [`auth.model.js`](./backend/src/models/auth.model.js) | `Auths` | User identity, bcrypt-hashed password, profile bio/label, reset token fields |
| [`preference.model.js`](./backend/src/models/preference.model.js) | `UserPreferences` | Personal Music DNA per `userId` |
| [`favorite.model.js`](./backend/src/models/favorite.model.js) | `Favorites` | Unique `(userId, provider, providerTrackId)` references |
| [`feedback.model.js`](./backend/src/models/feedback.model.js) | `UserFeedback` | Explicit `like`, `dislike`, and neutral `skip` events |
| [`moodEntry.model.js`](./backend/src/models/moodEntry.model.js) | `MoodEntries` | Separate `predictedExpression` (nullable) and `confirmedMood` history |
| [`listeningSession.model.js`](./backend/src/models/listeningSession.model.js) | `ListeningSessions` | Session duration, tracks played metadata (no stream URLs), and recap stats |
| [`blacklisted.model.js`](./backend/src/models/blacklisted.model.js) | `blackListToken` | MongoDB fallback store for revoked JWTs when Redis is offline |
| [`song.model.js`](./backend/src/models/song.model.js) | `songs` | Preserved legacy schema for `/api/song` |

---

## Application Workflows

1. **Authentication Workflow:**
   `Unauthenticated Visit (/home, /docs, etc.)` → `ProtectedMainLayout redirects to /login (preserves destination)` → `Register or Login` → `HttpOnly JWT Cookie issued` → `Return to intended route` → `Logout revokes JWT in Redis/MongoDB`.
2. **Music Discovery Workflow:**
   `Explore (/explore)` → `Keyword / Genre / Language / Mood / Energy filter or Surprise Me` → `Backend calls Jamendo /v3.0/tracks/` → `Select Track` → `Stream permitted audio in PlayerBar + log to ListeningSession`.
3. **Facial Expression Recommendation Workflow:**
   `Open /detect` → `Enable Camera` → `MediaPipe estimates visible expression locally` → `Vibe Check confirms or overrides mood` → `Select Match/Change MoodShift & Vibe Intensity` → `Rule-based scoring ranks Jamendo tracks` → `Play + inspect "Why this song?"`.
4. **Personalization Workflow:**
   `Update Personal Music DNA in /profile` → `Saved in UserPreferences` → `Scores weighted during /api/music/recommendations` → `Like / Dislike / Skip feedback updates UserFeedback` → `Future recommendations adapt`.

---

## Visual Assets and Screenshots

Full-page application UI screenshots are not currently committed in the repository (a dedicated `docs/screenshots/` folder can be added later). The repository does include SYORA's verified brand and editorial visual assets in `frontend/public/`:

| Asset | Path | Purpose |
| --- | --- | --- |
| SYORA Emblem / Touch Icon | [`frontend/public/apple-touch-icon.png`](./frontend/public/apple-touch-icon.png) | Browser favicon & mobile touch icon |
| Auth Split-Screen Hero | [`frontend/public/images/login-hero.jpg`](./frontend/public/images/login-hero.jpg) | Warm editorial photo displayed on `/login`, `/register`, `/forgot-password` |
| Home Hero Lifestyle Photo | [`frontend/public/images/home-hero.jpg`](./frontend/public/images/home-hero.jpg) | Hero visual on `/home` |

---

## Deployment Guide

SYORA supports **single-server deployment** (serving both the Express API and the compiled React SPA from `backend/public/`) as well as separate frontend/backend hosting.

### Single-Server Hosting (Configured for Render)

1. **Build Frontend for Relative `/api` Calls:**
   [`frontend/.env.production`](./frontend/.env.production) sets `VITE_API_URL=/api`. Build and copy `frontend/dist/` into `backend/public/`:
   ```bash
   cd frontend
   npm run build
   # Copy contents of frontend/dist/ into backend/public/
   ```
2. **Express 5 SPA & Proxy Support:**
   [`backend/src/app.js`](./backend/src/app.js) sets `app.set("trust proxy", 1)`, serves `backend/public/` via `express.static`, returns JSON `404` for unknown `/api/*` paths, and falls back to `index.html` via `app.get("/{*splat}", ...)`.
3. **Configure Render Web Service (`Root Directory: backend`):**
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment Variables:** `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`, `JAMENDO_CLIENT_ID`, `FRONTEND_ORIGIN`
4. **MongoDB Atlas Network Access:** Allow outbound Render connections (`0.0.0.0/0` or configured IP allowlist).
5. **Verify Live Deployment:** Check `GET /api/health` and load `/` in a browser over HTTPS (HTTPS is required by browsers for webcam access on `/detect`). *Note: During project verification, a live single-server Render deployment at `https://syora.onrender.com/` returned `200` on `/api/health`, `/`, `/docs`, `/favicon.ico`, and built `/assets/*`, and `401` on unauthenticated `/api/music/trending`.*

### Separate Frontend + Backend Hosting (Optional)
- Deploy `frontend/` (e.g., Vercel/Netlify) with `VITE_API_URL=https://<your-backend-domain>/api`.
- Deploy `backend/` with `FRONTEND_ORIGIN=https://<your-frontend-domain>` and `NODE_ENV=production`. *(Cross-domain cookies require `sameSite: "none"` + `secure: true` if frontend and backend use different top-level domains.)*

---

## Troubleshooting

| Issue | Common Cause | How to Identify | Suggested Solution |
| --- | --- | --- | --- |
| **MongoDB connection failure** | Invalid `MONGO_URI` or IP not allowlisted in Atlas | Startup log missing `Mongodb connect SuccessFully` | Verify `MONGO_URI` in `backend/.env` and allow `0.0.0.0/0` in MongoDB Atlas Network Access |
| **Jamendo auth / 502 error** | Missing or invalid `JAMENDO_CLIENT_ID` | `/api/health` shows `jamendoConfigured: false` or search returns 502/503 | Set a valid `JAMENDO_CLIENT_ID` from `devportal.jamendo.com` in `backend/.env` |
| **Empty search results** | Combined language + mood + speed filters too strict | Search returns `0 results` | Clear language or energy filters on `/explore` |
| **Camera denied or unavailable** | Browser permission blocked or camera locked by another app | `/detect` shows permission/hardware error banner | Allow webcam access in browser site settings, close conflicting video apps, or click **Continue Without Camera** |
| **Playback fails mid-session** | Jamendo stream URL token expired | Player shows playback error banner | SYORA automatically retries once via `/api/music/tracks/:id`; if unavailable, skip to the next track |
| **500 error on `/assets/*.js` in single-server mode** | `cors` running before static middleware or blocking same-origin `Origin` header | Browser console shows 500 on module scripts | Ensure `express.static(publicPath)` runs before `cors` and same-host `Origin` is allowed (already configured in `backend/src/app.js`) |
| **Session cookie not persisting on HTTPS host** | `NODE_ENV` not `production` or `trust proxy` missing | Redirected back to `/login` after successful login | Set `NODE_ENV=production` in host environment variables and keep `app.set("trust proxy", 1)` |

---

## Contributing and Development Guidelines

1. Fork the repository and create a feature branch:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Follow existing modular conventions (`controllers`, `services`, `routes`, `models` on the backend; feature folders and shared `components`/`services` on the frontend) and keep clear JSDoc/inline comments.
3. Verify changes before opening a pull request:
   ```bash
   # Backend integration verification (requires valid backend/.env)
   cd backend && npm test

   # Frontend lint & production build
   cd frontend && npm run lint && npm run build
   ```
4. Never commit `.env` files, API credentials, or audio downloads.

---

## License and Acknowledgements

### License

No open-source licence has been specified yet. *(There is no root `LICENSE` file in the repository; `backend/package.json` currently carries `"license": "ISC"` metadata.)*

### Acknowledgements

- **[Jamendo](https://www.jamendo.com/)** — Independent music catalogue and streaming provider via [Jamendo API v3.0](https://developer.jamendo.com/v3.0/docs), supporting Creative Commons-licensed artists.
- **Google MediaPipe (`@mediapipe/tasks-vision`)** — Client-side `FaceLandmarker` model for local facial-expression estimation.
- **Open-Source Ecosystem** — React, Vite, Tailwind CSS, React Router, Express, Mongoose, ioredis, Axios, React Hook Form, and React Toastify.
