import Favorite from "../models/favorite.model.js";
import UserFeedback from "../models/feedback.model.js";
import ListeningSession from "../models/listeningSession.model.js";
import UserPreference from "../models/preference.model.js";
import {
  fetchJamendoTrackById,
  fetchJamendoTracks,
  fetchJamendoTracksByIds,
} from "../services/jamendo.service.js";
import {
  getRecommendations,
  LISTENING_MODE_CONFIG,
  MOOD_QUERY_MAP,
  scoreTrack,
} from "../services/recommendation.service.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

/**
 * Supported genre collections displayed across Home and Explore Music.
 */
const SUPPORTED_GENRES = [
  { id: "pop", label: "Pop", fuzzytags: "pop" },
  { id: "hiphop", label: "Hip-Hop", fuzzytags: "hiphop+rap" },
  { id: "electronic", label: "Electronic", fuzzytags: "electronic+house+synth" },
  { id: "classical", label: "Classical", fuzzytags: "classical+piano+orchestral" },
  { id: "jazz", label: "Jazz", fuzzytags: "jazz+soul" },
  { id: "rock", label: "Rock", fuzzytags: "rock+indie" },
  { id: "acoustic", label: "Acoustic", fuzzytags: "acoustic+folk+guitar" },
  { id: "ambient", label: "Ambient", fuzzytags: "ambient+chillout+lofi" },
];

/**
 * Featured mood-based playlists rendered on Home and Explore using real Jamendo results.
 */
const FEATURED_PLAYLIST_DEFS = [
  {
    id: "feel-good",
    title: "Feel Good",
    subtitle: "Warm indie melodies and bright acoustic grooves",
    mood: "happy",
    fuzzytags: "happy+upbeat+indie+pop",
    speed: "medium",
  },
  {
    id: "slow-mornings",
    title: "Slow Mornings",
    subtitle: "Unhurried acoustic guitar and soft felt piano",
    mood: "calm",
    fuzzytags: "acoustic+piano+morning+soft",
    speed: "low",
  },
  {
    id: "deep-focus",
    title: "Deep Focus",
    subtitle: "Minimalist ambient textures for clear concentration",
    mood: "calm",
    fuzzytags: "ambient+instrumental+study+minimal",
    speed: "low",
  },
  {
    id: "late-night-lofi",
    title: "Late Night Lo-fi",
    subtitle: "Dusty downtempo beats and quiet midnight warmth",
    mood: "neutral",
    fuzzytags: "lofi+downtempo+chillout+jazz",
    speed: "low",
  },
  {
    id: "energy-boost",
    title: "Energy Boost",
    subtitle: "High-drive rhythms to lift your pace",
    mood: "energetic",
    fuzzytags: "energetic+electronic+dance+rock",
    speed: "high",
  },
];

/**
 * Helper to gather the user's preferences and feedback sets for recommendation scoring.
 */
const loadUserScoringContext = async (userId) => {
  const [preferencesDoc, feedbackDocs] = await Promise.all([
    UserPreference.findOne({ userId }).lean(),
    UserFeedback.find({ userId })
      .sort({ createdAt: -1 })
      .limit(200)
      .lean(),
  ]);

  const likedIds = new Set();
  const dislikedIds = new Set();
  const latestActionByTrack = new Map();

  for (const item of feedbackDocs) {
    if (!latestActionByTrack.has(item.providerTrackId)) {
      latestActionByTrack.set(item.providerTrackId, item.action);
    }
  }

  for (const [trackId, action] of latestActionByTrack.entries()) {
    if (action === "like") likedIds.add(trackId);
    if (action === "dislike") dislikedIds.add(trackId);
    // Notice "skip" is intentionally neither liked nor disliked
  }

  return {
    preferences: preferencesDoc || {
      preferredLanguages: ["en"],
      favoriteGenres: [],
      favoriteArtists: [],
      preferredStyles: [],
      energyLevel: 50,
    },
    likedIds,
    dislikedIds,
  };
};

/**
 * GET /api/music/search
 * Searches real Jamendo tracks by keyword, genre, language, mood, speed, or artist.
 */
export const searchMusicController = asyncHandler(async (req, res) => {
  const {
    q = "",
    genre = "",
    lang = "",
    mood = "",
    speed = "",
    artist = "",
    limit = 20,
    offset = 0,
  } = req.query;

  const cleanMood = String(mood || "").toLowerCase().trim();
  const moodConfig = MOOD_QUERY_MAP[cleanMood];
  const genreConfig = SUPPORTED_GENRES.find(
    (g) => g.id === String(genre || "").toLowerCase().trim()
  );

  const fuzzyParts = [];
  if (genreConfig) fuzzyParts.push(genreConfig.fuzzytags);
  else if (genre) fuzzyParts.push(String(genre).toLowerCase().trim());

  if (moodConfig) fuzzyParts.push(moodConfig.fuzzytags);

  const validSpeeds = ["verylow", "low", "medium", "high", "veryhigh"];
  const cleanSpeed = validSpeeds.includes(String(speed).toLowerCase())
    ? String(speed).toLowerCase()
    : undefined;

  const result = await fetchJamendoTracks({
    search: q ? String(q).trim() : undefined,
    artist_name: artist ? String(artist).trim() : undefined,
    fuzzytags: fuzzyParts.length ? fuzzyParts.join("+") : undefined,
    lang: lang ? String(lang).toLowerCase().trim() : undefined,
    speed: cleanSpeed,
    order: q ? "relevance" : "popularity_week",
    limit: Number(limit) || 20,
    offset: Number(offset) || 0,
  });

  return res.status(200).json(
    new ApiResponse("Tracks retrieved successfully from Jamendo", {
      tracks: result.tracks,
      totalCount: result.totalCount,
      hasMore: result.hasMore,
    })
  );
});

/**
 * GET /api/music/recommendations
 * Returns ranked recommendations using SYORA's rule-based engine,
 * Personal Music DNA, MoodShift, Vibe Intensity, and Listening Modes.
 */
export const getRecommendationsController = asyncHandler(async (req, res) => {
  const {
    mood = "calm",
    mode = "",
    shiftDirection = "match",
    vibeIntensity,
    limit = 16,
    offset = 0,
  } = req.query;

  const context = await loadUserScoringContext(req.user.id);

  const recommendations = await getRecommendations({
    confirmedMood: String(mood || "calm").toLowerCase(),
    listeningMode: String(mode || "").toLowerCase(),
    shiftDirection: String(shiftDirection || "match").toLowerCase(),
    vibeIntensity:
      vibeIntensity !== undefined && vibeIntensity !== ""
        ? Number(vibeIntensity)
        : undefined,
    preferences: context.preferences,
    likedIds: context.likedIds,
    dislikedIds: context.dislikedIds,
    limit: Math.min(Math.max(Number(limit) || 16, 1), 40),
    offset: Math.max(Number(offset) || 0, 0),
  });

  return res.status(200).json(
    new ApiResponse("Recommendations generated successfully", recommendations)
  );
});

/**
 * GET /api/music/trending
 * Fetches trending tracks and new discoveries from Jamendo.
 */
export const getTrendingMusicController = asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 40);
  const offset = Math.max(Number(req.query.offset) || 0, 0);
  const sortType = req.query.sort === "releasedate" ? "releasedate_desc" : "popularity_week";

  const result = await fetchJamendoTracks({
    order: sortType,
    limit,
    offset,
  });

  return res.status(200).json(
    new ApiResponse("Trending tracks retrieved successfully", {
      tracks: result.tracks,
      hasMore: result.hasMore,
    })
  );
});

/**
 * GET /api/music/genres
 * Returns SYORA's supported genres and, when `?genre=...` is passed,
 * real Jamendo tracks matching that genre.
 */
export const getGenresController = asyncHandler(async (req, res) => {
  const selectedGenre = String(req.query.genre || "").toLowerCase().trim();
  const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 40);

  if (!selectedGenre) {
    return res.status(200).json(
      new ApiResponse("Supported genres retrieved", {
        genres: SUPPORTED_GENRES,
        modes: Object.values(LISTENING_MODE_CONFIG),
      })
    );
  }

  const genreObj = SUPPORTED_GENRES.find((g) => g.id === selectedGenre);
  const result = await fetchJamendoTracks({
    fuzzytags: genreObj ? genreObj.fuzzytags : selectedGenre,
    order: "popularity_total",
    limit,
  });

  return res.status(200).json(
    new ApiResponse("Genre tracks retrieved", {
      genre: genreObj || { id: selectedGenre, label: selectedGenre },
      tracks: result.tracks,
    })
  );
});

/**
 * GET /api/music/playlists
 * Populates SYORA's curated mood-based playlists with real Jamendo tracks.
 */
export const getPlaylistsController = asyncHandler(async (req, res) => {
  const { playlistId = "" } = req.query;

  const targetDefs = playlistId
    ? FEATURED_PLAYLIST_DEFS.filter((p) => p.id === playlistId)
    : FEATURED_PLAYLIST_DEFS;

  if (playlistId && targetDefs.length === 0) {
    throw new ApiError("Requested playlist collection was not found.", 404);
  }

  const context = await loadUserScoringContext(req.user.id);

  const playlists = await Promise.all(
    targetDefs.map(async (def) => {
      const { tracks } = await fetchJamendoTracks({
        fuzzytags: def.fuzzytags,
        speed: def.speed,
        order: "popularity_week",
        limit: playlistId ? 16 : 6,
      });

      const scoredTracks = tracks.map((track) =>
        scoreTrack(track, {
          confirmedMood: def.mood,
          vibeIntensity: def.speed === "high" ? 80 : def.speed === "low" ? 30 : 50,
          preferences: context.preferences,
          likedIds: context.likedIds,
          dislikedIds: context.dislikedIds,
        })
      );

      const totalDuration = scoredTracks.reduce((sum, t) => sum + (t.duration || 0), 0);

      return {
        ...def,
        trackCount: scoredTracks.length,
        totalDurationSeconds: totalDuration,
        artworkUrl: scoredTracks[0]?.artworkUrl || "",
        tracks: scoredTracks,
      };
    })
  );

  return res.status(200).json(
    new ApiResponse("Mood-based playlists retrieved successfully", {
      playlists,
    })
  );
});

/**
 * GET /api/music/surprise
 * Picks an unexpected real track from Jamendo while avoiding the user's
 * recently played or explicitly disliked tracks when alternatives exist.
 */
export const getSurpriseTrackController = asyncHandler(async (req, res) => {
  const [recentSessions, feedbackDocs, preferencesDoc] = await Promise.all([
    ListeningSession.find({ userId: req.user.id })
      .sort({ startedAt: -1 })
      .limit(5)
      .lean(),
    UserFeedback.find({ userId: req.user.id, action: "dislike" }).lean(),
    UserPreference.findOne({ userId: req.user.id }).lean(),
  ]);

  const recentIds = new Set();
  for (const session of recentSessions) {
    for (const track of session.tracksPlayed || []) {
      recentIds.add(track.providerTrackId);
    }
  }
  const dislikedIds = new Set(feedbackDocs.map((f) => f.providerTrackId));

  // Rotate across unexpected discovery tags and random page offset
  const surpriseTags = [
    "indie+electronic",
    "jazz+soul",
    "acoustic+folk",
    "cinematic+ambient",
    "funk+groovy",
    "lofi+chillout",
  ];
  const randomTag = surpriseTags[Math.floor(Math.random() * surpriseTags.length)];
  const randomOffset = Math.floor(Math.random() * 40);

  let { tracks } = await fetchJamendoTracks({
    fuzzytags: randomTag,
    order: "popularity_week",
    limit: 20,
    offset: randomOffset,
  });

  if (!tracks.length) {
    ({ tracks } = await fetchJamendoTracks({
      order: "popularity_total",
      limit: 20,
      offset: 0,
    }));
  }

  if (!tracks.length) {
    throw new ApiError("No surprise tracks could be loaded from Jamendo right now.", 404);
  }

  const freshCandidates = tracks.filter(
    (t) => !recentIds.has(t.providerTrackId) && !dislikedIds.has(t.providerTrackId)
  );
  const pool = freshCandidates.length > 0 ? freshCandidates : tracks;
  const chosen = pool[Math.floor(Math.random() * pool.length)];

  const scored = scoreTrack(chosen, {
    confirmedMood: "neutral",
    vibeIntensity: preferencesDoc?.energyLevel ?? 50,
    preferences: preferencesDoc || {},
  });

  return res.status(200).json(
    new ApiResponse("Surprise track selected", {
      track: {
        ...scored,
        whyThisSong: {
          ...scored.whyThisSong,
          factors: ["Surprise Discovery", ...scored.whyThisSong.factors].slice(0, 4),
        },
      },
    })
  );
});

/**
 * GET /api/music/tracks/:id
 * Resolves fresh Jamendo metadata and streaming URL for a single track ID.
 */
export const getTrackByIdController = asyncHandler(async (req, res) => {
  const track = await fetchJamendoTrackById(req.params.id);

  // Check if user has favorited this track
  const isFavorite = Boolean(
    await Favorite.exists({
      userId: req.user.id,
      providerTrackId: track.providerTrackId,
    })
  );

  return res.status(200).json(
    new ApiResponse("Track retrieved successfully", {
      track: { ...track, isFavorite },
    })
  );
});

/**
 * POST /api/music/tracks/batch
 * Resolves fresh Jamendo metadata for a list of Jamendo track IDs.
 */
export const getTracksBatchController = asyncHandler(async (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids : [];
  const tracks = await fetchJamendoTracksByIds(ids);

  return res.status(200).json(
    new ApiResponse("Batch tracks retrieved successfully", { tracks })
  );
});
