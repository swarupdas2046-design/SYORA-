/**
 * Structured product & developer documentation sections for SYORA (`/docs`).
 * Every section accurately describes the implemented architecture, privacy
 * guarantees, Jamendo attribution model, and recommendation scoring rules.
 */
export const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Camera Permission",
    detail:
      "SYORA only requests webcam access after you explicitly click Enable Camera on the Face Detection page.",
  },
  {
    step: "02",
    title: "Facial Expression Detection",
    detail:
      "MediaPipe FaceLandmarker inspects live video frames inside your browser without uploading frames to any server.",
  },
  {
    step: "03",
    title: "Expression Analysis",
    detail:
      "Blendshape scores (smile, jaw opening, brow raise, frown) estimate visible expressions such as happy, sad, surprised, or neutral.",
  },
  {
    step: "04",
    title: "Mood Confirmation",
    detail:
      "Vibe Check asks whether the estimated expression matches how you feel, letting you confirm or manually pick your mood.",
  },
  {
    step: "05",
    title: "Music Preferences",
    detail:
      "Your Personal Music DNA (genres, languages, styles, energy) and MoodShift settings shape the query.",
  },
  {
    step: "06",
    title: "Jamendo Catalogue Search",
    detail:
      "SYORA's Express backend queries Jamendo API v3.0 /tracks/ securely with the server-side Client ID and verifies stream & licence URLs.",
  },
  {
    step: "07",
    title: "Recommendation Engine",
    detail:
      "Rule-based transparent scoring ranks tracks across Mood (40), Genre (20), Language (15), Energy (20), and Positive Feedback (5).",
  },
  {
    step: "08",
    title: "Streaming Playback",
    detail:
      "Permitted Jamendo MP3 stream URLs play in SYORA's persistent audio player with artist and Creative Commons attribution.",
  },
];

export const DOC_SECTIONS = [
  {
    id: "introduction",
    title: "1. Introduction",
    category: "Overview",
    summary:
      "Welcome to SYORA — an AI-powered, emotion-aware music discovery platform built around user control, transparent recommendations, and independent music streaming via Jamendo.",
    bullets: [
      "Tagline: Feel Your Mood. Find Your Music.",
      "Non-commercial student & portfolio music-tech application.",
      "Built with React, Tailwind CSS, MediaPipe FaceLandmarker, Node.js, Express, MongoDB, Redis, and Jamendo API v3.0.",
    ],
  },
  {
    id: "what-is-syora",
    title: "2. What Is SYORA?",
    category: "Overview",
    summary:
      "SYORA connects visible facial-expression cues, user-confirmed moods, Personal Music DNA preferences, and listening modes with real independent music from Jamendo.",
    bullets: [
      "Treats facial analysis strictly as an estimate—never a medical or psychological diagnosis.",
      "Always gives you final authority over your confirmed mood before recommendations run.",
      "Persists favorites, feedback, listening sessions, and mood entries per authenticated account.",
    ],
  },
  {
    id: "getting-started",
    title: "3. Getting Started",
    category: "Onboarding",
    summary:
      "Getting started takes three quick steps: sign in, set your Personal Music DNA in Profile, and launch either Face Detection or Explore Music.",
    bullets: [
      "1. Create or log into your SYORA account.",
      "2. Visit Profile to pick your preferred languages, genres, and baseline energy.",
      "3. Open Face Detection (/detect) or Explore Music (/explore) to start listening.",
    ],
  },
  {
    id: "creating-an-account",
    title: "4. Creating an Account",
    category: "Onboarding",
    summary:
      "All SYORA pages—including Documentation—are protected by authentication using bcrypt password hashing and HttpOnly JWT cookies.",
    bullets: [
      "Register at /register with your full name, email, password, confirmation, and terms acceptance.",
      "Sign in at /login with optional Remember Me (30-day session cookie).",
      "Logging out blacklists the active JWT in Redis (with MongoDB fallback) and clears your cookie.",
    ],
  },
  {
    id: "home-dashboard",
    title: "5. Home Dashboard",
    category: "Core Features",
    summary:
      "Your /home dashboard greets you by time of day and gives immediate access to Listening Modes, Mood-Based Playlists, Personalized Recommendations, and Recently Played history.",
    bullets: [
      "Quick Listening Modes: Focus, Chill, Workout, and Sleep.",
      "Featured Mood-Based Playlists populated dynamically with live Jamendo tracks.",
      "Direct shortcuts to Start Face Detection and Explore Music.",
    ],
  },
  {
    id: "explore-music",
    title: "6. Explore Music",
    category: "Core Features",
    summary:
      "Explore Music (/explore) searches the real Jamendo v3.0 catalogue through SYORA's backend API.",
    bullets: [
      "Filter by keyword, genre, language, mood tags, and Jamendo speed categories.",
      "Use Surprise Me to discover an unexpected Jamendo track while avoiding recently played or disliked songs.",
      "Browse Trending Now, New Discoveries, Playlist Spotlights, and Featured Artists.",
    ],
  },
  {
    id: "how-face-detection-works",
    title: "7. How Face Detection Works",
    category: "Expression & Mood",
    summary:
      "SYORA uses @mediapipe/tasks-vision FaceLandmarker running locally inside your browser to read facial blendshapes from your webcam.",
    showPipeline: true,
    bullets: [
      "Webcam access is only requested after you click Enable Camera.",
      "If lighting is dim, no face is visible, or multiple faces appear, SYORA displays clear guidance.",
      "Camera tracks stop immediately when you turn off the camera or navigate away from /detect.",
    ],
  },
  {
    id: "understanding-facial-expressions",
    title: "8. Understanding Facial Expressions",
    category: "Expression & Mood",
    summary:
      "Blendshape thresholds estimate happy, surprised, sad, or neutral visible expressions. These estimates are probabilistic visual cues, not factual emotional truth.",
    callout:
      "Important Philosophy: Facial expressions are estimates and may not reflect how you actually feel. SYORA never makes medical or psychological claims.",
    bullets: [
      "Predicted expression and confirmed mood are stored separately in MongoDB.",
      "You can always override the estimate or skip camera usage altogether.",
    ],
  },
  {
    id: "vibe-check",
    title: "9. Vibe Check",
    category: "Expression & Mood",
    summary:
      "Immediately after expression estimation, Vibe Check asks: 'Does this match your current vibe?'",
    bullets: [
      "Confirm the estimated expression or pick manually from Happy, Sad, Calm, Neutral, Energetic, or Surprised.",
      "Only your confirmed mood drives the recommendation query and Vibe Journal mood log.",
    ],
  },
  {
    id: "music-recommendation-system",
    title: "10. Music Recommendation System",
    category: "Intelligence",
    summary:
      "SYORA uses a transparent, rule-based scoring engine (0–100) without black-box LLMs or unverified metadata.",
    bullets: [
      "Mood compatibility: 40 points",
      "Genre compatibility: 20 points",
      "Language compatibility: 15 points",
      "Energy / Vibe Intensity compatibility: 20 points",
      "Positive feedback (likes): 5 points",
      "Missing metadata fields are never punished; scores normalize across available fields.",
    ],
  },
  {
    id: "moodshift",
    title: "11. MoodShift",
    category: "Intelligence",
    summary:
      "MoodShift lets you decide whether to stay with your current vibe or gradually shift toward another energy state.",
    bullets: [
      "Match My Mood: plays tracks aligned with your confirmed mood.",
      "Change My Mood: choose More energetic, More relaxed, More cheerful, or More focused.",
      "Builds progressions across Jamendo speed tiers (verylow, low, medium, high, veryhigh) and notes transparently when intermediate speed metadata is sparse.",
    ],
  },
  {
    id: "vibe-intensity",
    title: "12. Vibe Intensity",
    category: "Intelligence",
    summary:
      "A 0–100 slider (Relaxed 0–34, Balanced 35–69, Energetic 70–100) that steers recommendation ranking.",
    bullets: [
      "Maps heuristically to Jamendo's coarse speed field (verylow through veryhigh).",
      "Treated transparently as an application heuristic rather than exact BPM.",
    ],
  },
  {
    id: "why-this-song",
    title: "13. Why This Song?",
    category: "Intelligence",
    summary:
      "Every recommended track includes a 'Why this song?' button showing the exact factors that earned its recommendation score.",
    bullets: [
      "Displays actual matched mood tags, genres, language, speed range, or previous likes.",
      "Shows which metadata fields were present or unknown on Jamendo.",
    ],
  },
  {
    id: "listening-modes",
    title: "14. Listening Modes",
    category: "Core Features",
    summary:
      "Four curated activity modes work independently of camera detection: Focus, Chill, Workout, and Sleep.",
    bullets: [
      "Focus: instrumental and steady acoustic/ambient tracks.",
      "Chill: warm lo-fi, acoustic, and downtempo grooves.",
      "Workout: energetic, high-tempo rock, electronic, and dance tracks.",
      "Sleep: soft ambient and peaceful slow-tempo soundscapes.",
    ],
  },
  {
    id: "music-player",
    title: "15. Music Player",
    category: "Playback",
    summary:
      "SYORA's persistent dark audio player stays docked across pages and expands into a full listening studio with Up Next queue management.",
    bullets: [
      "Includes Play/Pause, Previous/Next, Seek Bar, Volume, Mute, Shuffle, Repeat (off/all/one), and Playback Speed.",
      "Automatically attempts one fresh Jamendo track lookup if a stream URL expires.",
      "Positioned cleanly above mobile bottom navigation on small screens.",
    ],
  },
  {
    id: "favorites-and-feedback",
    title: "16. Favorites and Feedback",
    category: "Personalization",
    summary:
      "Save favorites and record Like, Dislike, or Skip actions associated with your account.",
    bullets: [
      "Favorites store only Jamendo track IDs in MongoDB and fetch fresh metadata & stream URLs when opened.",
      "Likes boost similar tracks; dislikes filter them out; skips are recorded neutrally and NEVER treated as dislikes.",
    ],
  },
  {
    id: "vibe-journal",
    title: "17. Vibe Journal",
    category: "History",
    summary:
      "Your /journal dashboard summarizes persisted listening time, tracks played, favourite genre, listening sessions, and confirmed mood cadence.",
    bullets: [
      "Filter by This Week, This Month, or All Time.",
      "Displays real persisted MongoDB records with clean empty states for new accounts.",
    ],
  },
  {
    id: "session-recap",
    title: "18. Session Recap",
    category: "History",
    summary:
      "Integrated directly into Vibe Journal and My Favorites, Session Recap captures listening duration, tracks played, songs liked, and selected mood when you finish a session.",
    bullets: [
      "Click 'Finish Session & Recap' in Vibe Journal to close and summarize your active session.",
    ],
  },
  {
    id: "jamendo-provider-and-attribution",
    title: "19. Jamendo Music Provider and Attribution",
    category: "Compliance",
    summary:
      "SYORA streams real independent music via Jamendo API v3.0. Jamendo is the content provider and independent artists remain the creators.",
    bullets: [
      "Every track displays the artist name, Jamendo attribution, direct Jamendo Track Page link (shareurl), and Creative Commons licence link (license_ccurl).",
      "Only Jamendo's streaming `audio` URL is used for playback—never unauthorized downloads or offline copies.",
      "Tracks without a clear streaming URL or licence URL are excluded.",
    ],
  },
  {
    id: "privacy-and-camera-permissions",
    title: "20. Privacy and Camera Permissions",
    category: "Compliance",
    summary:
      "Webcam frames remain in local browser memory during Face Detection and are never stored in MongoDB or uploaded to external servers.",
    bullets: [
      "All Jamendo API requests pass through SYORA's backend so JAMENDO_CLIENT_ID is never exposed in browser code.",
      "You can use every music feature in SYORA without enabling your camera.",
    ],
  },
  {
    id: "troubleshooting",
    title: "21. Troubleshooting",
    category: "Support",
    summary:
      "Quick fixes for common camera, playback, or authentication issues.",
    bullets: [
      "Camera blocked: allow camera permissions in your browser address bar, ensure no other video app locks the webcam, or click Continue Without Camera.",
      "Track fails to play: Jamendo stream tokens expire over time—click Play Next or refresh the list to resolve a fresh stream URL.",
      "No search results: remove strict language or energy filters on Explore Music for broader Jamendo matches.",
    ],
  },
  {
    id: "faq",
    title: "22. Frequently Asked Questions",
    category: "Support",
    summary: "Answers to common questions about SYORA 1.0.",
    faqs: [
      {
        q: "Can I use SYORA without a camera?",
        a: "Yes. You can skip the camera on /detect to pick a mood manually, or use Home, Listening Modes, and Explore Music directly.",
      },
      {
        q: "Does SYORA store my webcam video or photos?",
        a: "No. MediaPipe runs entirely inside your browser and video frames are never saved or uploaded.",
      },
      {
        q: "Why does SYORA show Jamendo links and licences on tracks?",
        a: "Independent artists publish on Jamendo under Creative Commons licences. Displaying the artist, Jamendo share link, and licence URL honours their rights and Jamendo API terms.",
      },
      {
        q: "Are skipped songs treated as dislikes?",
        a: "No. Skips are logged purely as neutral telemetry and never penalize a song or artist.",
      },
    ],
  },
];
