import Favorite from "../models/favorite.model.js";
import UserFeedback from "../models/feedback.model.js";
import ListeningSession from "../models/listeningSession.model.js";
import MoodEntry from "../models/moodEntry.model.js";
import UserPreference from "../models/preference.model.js";
import { fetchJamendoTracksByIds } from "../services/jamendo.service.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

/**
 * GET /api/preferences
 * Retrieves the authenticated user's Personal Music DNA preferences.
 */
export const getPreferencesController = asyncHandler(async (req, res) => {
  let prefs = await UserPreference.findOne({ userId: req.user.id }).lean();

  if (!prefs) {
    prefs = await UserPreference.create({ userId: req.user.id });
  }

  return res
    .status(200)
    .json(new ApiResponse("Preferences retrieved successfully", prefs));
});

/**
 * PUT /api/preferences
 * Updates the authenticated user's Personal Music DNA preferences.
 */
export const updatePreferencesController = asyncHandler(async (req, res) => {
  const {
    preferredLanguages,
    favoriteGenres,
    favoriteArtists,
    preferredStyles,
    energyLevel,
    onboardingCompleted,
  } = req.body;

  const sanitizeList = (list) =>
    Array.isArray(list)
      ? [...new Set(list.map((v) => String(v).trim()).filter(Boolean))].slice(0, 20)
      : undefined;

  const updateFields = {};
  const cleanLangs = sanitizeList(preferredLanguages);
  const cleanGenres = sanitizeList(favoriteGenres);
  const cleanArtists = sanitizeList(favoriteArtists);
  const cleanStyles = sanitizeList(preferredStyles);

  if (cleanLangs) updateFields.preferredLanguages = cleanLangs;
  if (cleanGenres) updateFields.favoriteGenres = cleanGenres;
  if (cleanArtists) updateFields.favoriteArtists = cleanArtists;
  if (cleanStyles) updateFields.preferredStyles = cleanStyles;

  if (energyLevel !== undefined) {
    updateFields.energyLevel = Math.min(Math.max(Number(energyLevel) || 50, 0), 100);
  }
  if (typeof onboardingCompleted === "boolean") {
    updateFields.onboardingCompleted = onboardingCompleted;
  }

  const updated = await UserPreference.findOneAndUpdate(
    { userId: req.user.id },
    { $set: updateFields, $setOnInsert: { userId: req.user.id } },
    { returnDocument: "after", upsert: true }
  ).lean();

  return res
    .status(200)
    .json(new ApiResponse("Preferences saved successfully", updated));
});

/**
 * GET /api/favorites
 * Fetches the user's saved Jamendo track IDs from MongoDB and resolves live
 * track metadata and fresh streaming URLs from Jamendo.
 */
export const getFavoritesController = asyncHandler(async (req, res) => {
  const savedFavorites = await Favorite.find({ userId: req.user.id })
    .sort({ createdAt: -1 })
    .lean();

  if (savedFavorites.length === 0) {
    return res.status(200).json(
      new ApiResponse("No favorites saved yet", {
        tracks: [],
        favoriteIds: [],
        artists: [],
      })
    );
  }

  const trackIds = savedFavorites.map((fav) => fav.providerTrackId);
  let liveTracks = [];
  let providerWarning = "";

  try {
    liveTracks = await fetchJamendoTracksByIds(trackIds);
  } catch (error) {
    providerWarning = error.message;
  }

  const liveMap = new Map(liveTracks.map((t) => [t.providerTrackId, t]));

  // Keep user's saved ordering and flag any track temporarily unavailable on Jamendo
  const resolvedTracks = savedFavorites
    .map((fav) => {
      const live = liveMap.get(fav.providerTrackId);
      if (!live) return null;
      return {
        ...live,
        favoritedAt: fav.createdAt,
        moodTag: fav.moodTag || live.moodTags?.[0] || "",
        isFavorite: true,
      };
    })
    .filter(Boolean);

  // Build unique favourite artists summary from live metadata
  const artistMap = new Map();
  for (const track of resolvedTracks) {
    if (!artistMap.has(track.artist)) {
      artistMap.set(track.artist, {
        name: track.artist,
        artistId: track.artistId,
        artworkUrl: track.artworkUrl,
        genre: track.genreTags?.[0] || "Independent",
        trackCount: 1,
      });
    } else {
      artistMap.get(track.artist).trackCount += 1;
    }
  }

  return res.status(200).json(
    new ApiResponse("Favorites retrieved successfully", {
      tracks: resolvedTracks,
      favoriteIds: trackIds,
      artists: Array.from(artistMap.values()),
      providerWarning,
    })
  );
});

/**
 * POST /api/favorites
 * Saves a Jamendo track ID reference to the user's Favorites collection.
 */
export const addFavoriteController = asyncHandler(async (req, res) => {
  const { providerTrackId, artistName = "", moodTag = "" } = req.body;
  const cleanId = String(providerTrackId || "").trim();

  if (!/^\d+$/.test(cleanId)) {
    throw new ApiError("A valid Jamendo track ID is required.", 400);
  }

  const favorite = await Favorite.findOneAndUpdate(
    {
      userId: req.user.id,
      provider: "jamendo",
      providerTrackId: cleanId,
    },
    {
      $setOnInsert: {
        userId: req.user.id,
        provider: "jamendo",
        providerTrackId: cleanId,
      },
      $set: {
        artistName: String(artistName || "").trim(),
        moodTag: String(moodTag || "").trim(),
      },
    },
    { returnDocument: "after", upsert: true }
  ).lean();

  return res
    .status(201)
    .json(new ApiResponse("Added to your favorites", favorite));
});

/**
 * DELETE /api/favorites/:trackId
 * Removes a track from the authenticated user's Favorites collection.
 */
export const removeFavoriteController = asyncHandler(async (req, res) => {
  const cleanId = String(req.params.trackId || "").trim();
  await Favorite.deleteOne({
    userId: req.user.id,
    providerTrackId: cleanId,
  });

  return res
    .status(200)
    .json(new ApiResponse("Removed from favorites", { providerTrackId: cleanId }));
});

/**
 * POST /api/feedback
 * Records user track feedback (`like`, `dislike`, or `skip`).
 */
export const recordFeedbackController = asyncHandler(async (req, res) => {
  const { providerTrackId, action, moodContext = "" } = req.body;
  const cleanId = String(providerTrackId || "").trim();

  if (!/^\d+$/.test(cleanId)) {
    throw new ApiError("A valid track ID is required for feedback.", 400);
  }

  if (!["like", "dislike", "skip"].includes(action)) {
    throw new ApiError("Feedback action must be like, dislike, or skip.", 400);
  }

  const feedback = await UserFeedback.create({
    userId: req.user.id,
    provider: "jamendo",
    providerTrackId: cleanId,
    action,
    moodContext: String(moodContext || "").trim(),
  });

  return res
    .status(201)
    .json(new ApiResponse(`Track ${action} recorded`, feedback));
});

/**
 * GET /api/feedback
 * Returns a summary of the user's liked and disliked Jamendo track IDs.
 */
export const getFeedbackSummaryController = asyncHandler(async (req, res) => {
  const items = await UserFeedback.find({ userId: req.user.id })
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();

  const likedIds = [];
  const dislikedIds = [];
  const seen = new Set();

  for (const item of items) {
    if (seen.has(item.providerTrackId)) continue;
    seen.add(item.providerTrackId);
    if (item.action === "like") likedIds.push(item.providerTrackId);
    if (item.action === "dislike") dislikedIds.push(item.providerTrackId);
  }

  return res.status(200).json(
    new ApiResponse("Feedback summary retrieved", {
      likedIds,
      dislikedIds,
    })
  );
});

/**
 * POST /api/journal/mood
 * Saves a user-confirmed mood entry (alongside optional camera expression estimate)
 * and opens or updates a matching listening session.
 */
export const logMoodEntryController = asyncHandler(async (req, res) => {
  const {
    predictedExpression = null,
    confirmedMood,
    source = "manual",
    listeningMode = "",
    shiftDirection = "match",
    vibeIntensity = 50,
  } = req.body;

  const validMoods = ["happy", "sad", "calm", "neutral", "energetic", "surprised"];
  const cleanMood = String(confirmedMood || "").toLowerCase().trim();

  if (!validMoods.includes(cleanMood)) {
    throw new ApiError("Please select a valid confirmed mood.", 400);
  }

  const entry = await MoodEntry.create({
    userId: req.user.id,
    predictedExpression: predictedExpression ? String(predictedExpression).toLowerCase() : null,
    confirmedMood: cleanMood,
    source: ["camera", "manual", "mode"].includes(source) ? source : "manual",
    listeningMode: String(listeningMode || "").toLowerCase(),
    shiftDirection: ["match", "energetic", "relaxed", "cheerful", "focused", ""].includes(
      shiftDirection
    )
      ? shiftDirection
      : "match",
    vibeIntensity: Math.min(Math.max(Number(vibeIntensity) || 50, 0), 100),
  });

  return res
    .status(201)
    .json(new ApiResponse("Mood entry saved to Vibe Journal", entry));
});

/**
 * POST /api/journal/sessions/play
 * Appends a played track to the user's active listening session (or starts a new one).
 */
export const recordTrackPlayController = asyncHandler(async (req, res) => {
  const {
    providerTrackId,
    title,
    artist = "Independent Artist",
    artworkUrl = "",
    genreTags = [],
    moodTag = "",
    durationSeconds = 0,
    listenedSeconds = 0,
    providerTrackUrl = "",
    licenseUrl = "",
    confirmedMood = "calm",
    listeningMode = "",
    likedIncrement = 0,
  } = req.body;

  const cleanId = String(providerTrackId || "").trim();
  if (!cleanId || !title) {
    throw new ApiError("Track ID and title are required to record playback.", 400);
  }

  // Reuse an open session started within the last 2 hours, or create a fresh session
  const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
  let session = await ListeningSession.findOne({
    userId: req.user.id,
    endedAt: null,
    updatedAt: { $gte: twoHoursAgo },
  }).sort({ updatedAt: -1 });

  if (!session) {
    session = new ListeningSession({
      userId: req.user.id,
      startedAt: new Date(),
      confirmedMood: String(confirmedMood || "calm").toLowerCase(),
      listeningMode: String(listeningMode || "").toLowerCase(),
      tracksPlayed: [],
    });
  }

  const effectiveListenSeconds = Math.max(
    Number(listenedSeconds) || Math.min(Number(durationSeconds) || 120, 180),
    0
  );

  // Avoid duplicate back-to-back logs for the exact same track within 60 seconds
  const lastTrack = session.tracksPlayed[session.tracksPlayed.length - 1];
  const isImmediateDuplicate =
    lastTrack &&
    lastTrack.providerTrackId === cleanId &&
    Date.now() - new Date(lastTrack.playedAt).getTime() < 60 * 1000;

  if (!isImmediateDuplicate) {
    session.tracksPlayed.push({
      providerTrackId: cleanId,
      title: String(title).slice(0, 140),
      artist: String(artist).slice(0, 100),
      artworkUrl: String(artworkUrl || ""),
      genreTags: Array.isArray(genreTags) ? genreTags.slice(0, 5) : [],
      moodTag: String(moodTag || confirmedMood || "").toLowerCase(),
      durationSeconds: Number(durationSeconds) || 0,
      providerTrackUrl: String(providerTrackUrl || ""),
      licenseUrl: String(licenseUrl || ""),
      playedAt: new Date(),
    });
    session.durationSeconds += effectiveListenSeconds;
  }

  if (confirmedMood) session.confirmedMood = String(confirmedMood).toLowerCase();
  if (listeningMode) session.listeningMode = String(listeningMode).toLowerCase();
  if (likedIncrement > 0) session.tracksLikedCount += Number(likedIncrement);

  await session.save();

  return res
    .status(200)
    .json(new ApiResponse("Playback recorded to session", session));
});

/**
 * POST /api/journal/sessions/end
 * Finalizes the current active listening session and returns a real Session Recap.
 */
export const endListeningSessionController = asyncHandler(async (req, res) => {
  const session = await ListeningSession.findOne({
    userId: req.user.id,
    endedAt: null,
  }).sort({ updatedAt: -1 });

  if (!session) {
    return res.status(200).json(
      new ApiResponse("No active session to end", { recap: null })
    );
  }

  session.endedAt = new Date();
  await session.save();

  const recap = {
    sessionId: session._id,
    durationSeconds: session.durationSeconds,
    tracksPlayedCount: session.tracksPlayed.length,
    songsLikedCount: session.tracksLikedCount,
    selectedMood: session.confirmedMood || "calm",
    listeningMode: session.listeningMode || "",
    startedAt: session.startedAt,
    endedAt: session.endedAt,
    recentlyPlayedTracks: [...session.tracksPlayed].reverse().slice(0, 8),
  };

  return res
    .status(200)
    .json(new ApiResponse("Listening session completed", { recap }));
});

/**
 * GET /api/journal
 * Computes real persisted metrics for Vibe Journal & Session Recap
 * (no fabricated numbers — empty accounts receive clean zeroed stats).
 */
export const getVibeJournalController = asyncHandler(async (req, res) => {
  const timeframe = String(req.query.timeframe || "week").toLowerCase();
  let sinceDate = null;

  if (timeframe === "week") {
    sinceDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  } else if (timeframe === "month") {
    sinceDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  }

  const sessionQuery = { userId: req.user.id };
  const moodQuery = { userId: req.user.id };
  const feedbackQuery = { userId: req.user.id, action: "like" };

  if (sinceDate) {
    sessionQuery.startedAt = { $gte: sinceDate };
    moodQuery.createdAt = { $gte: sinceDate };
    feedbackQuery.createdAt = { $gte: sinceDate };
  }

  const [sessions, moodEntries, likedCount] = await Promise.all([
    ListeningSession.find(sessionQuery).sort({ startedAt: -1 }).lean(),
    MoodEntry.find(moodQuery).sort({ createdAt: -1 }).lean(),
    UserFeedback.countDocuments(feedbackQuery),
  ]);

  let totalListeningSeconds = 0;
  let totalTracksPlayed = 0;
  const genreCounts = new Map();
  const trackCounts = new Map();
  const recentlyPlayed = [];

  for (const session of sessions) {
    totalListeningSeconds += session.durationSeconds || 0;
    const played = session.tracksPlayed || [];
    totalTracksPlayed += played.length;

    for (const track of played) {
      for (const g of track.genreTags || []) {
        const cleanGenre = g.toLowerCase();
        genreCounts.set(cleanGenre, (genreCounts.get(cleanGenre) || 0) + 1);
      }

      const existing = trackCounts.get(track.providerTrackId);
      if (existing) {
        existing.playCount += 1;
      } else {
        trackCounts.set(track.providerTrackId, {
          providerTrackId: track.providerTrackId,
          title: track.title,
          artist: track.artist,
          artworkUrl: track.artworkUrl,
          moodTag: track.moodTag,
          durationSeconds: track.durationSeconds,
          providerTrackUrl: track.providerTrackUrl,
          licenseUrl: track.licenseUrl,
          playCount: 1,
        });
      }

      recentlyPlayed.push({
        ...track,
        sessionMood: session.confirmedMood,
      });
    }
  }

  recentlyPlayed.sort((a, b) => new Date(b.playedAt) - new Date(a.playedAt));

  // Genre distribution percentages
  const totalGenreMentions = Array.from(genreCounts.values()).reduce((a, b) => a + b, 0);
  const genreTrends = Array.from(genreCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([genre, count]) => ({
      genre,
      count,
      percentage: totalGenreMentions ? Math.round((count / totalGenreMentions) * 100) : 0,
    }));

  const favoriteGenre = genreTrends[0]?.genre || null;

  // Weekly mood cadence (Mon - Sun)
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const orderedDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const dayBuckets = new Map(
    orderedDays.map((day) => [day, { day, count: 0, moods: {} }])
  );

  for (const entry of moodEntries) {
    const dayLabel = dayNames[new Date(entry.createdAt).getDay()];
    const bucket = dayBuckets.get(dayLabel);
    if (bucket) {
      bucket.count += 1;
      bucket.moods[entry.confirmedMood] = (bucket.moods[entry.confirmedMood] || 0) + 1;
    }
  }

  const weeklyCadence = orderedDays.map((day) => {
    const bucket = dayBuckets.get(day);
    const dominantMood =
      Object.entries(bucket.moods).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
    return {
      day,
      count: bucket.count,
      dominantMood,
    };
  });

  const mostPlayedSongs = Array.from(trackCounts.values())
    .sort((a, b) => b.playCount - a.playCount)
    .slice(0, 6);

  const latestSession = sessions[0] || null;
  const latestRecap = latestSession
    ? {
        sessionId: latestSession._id,
        durationSeconds: latestSession.durationSeconds,
        tracksPlayedCount: latestSession.tracksPlayed?.length || 0,
        songsLikedCount: latestSession.tracksLikedCount || likedCount,
        selectedMood: latestSession.confirmedMood || "calm",
        listeningMode: latestSession.listeningMode || "",
        startedAt: latestSession.startedAt,
        endedAt: latestSession.endedAt,
        recentlyPlayedTracks: [...(latestSession.tracksPlayed || [])]
          .reverse()
          .slice(0, 6),
      }
    : null;

  return res.status(200).json(
    new ApiResponse("Vibe Journal retrieved successfully", {
      timeframe,
      summary: {
        totalListeningSeconds,
        totalTracksPlayed,
        favoriteGenre,
        listeningSessionsCount: sessions.length,
        likedTracksCount: likedCount,
      },
      weeklyCadence,
      genreTrends,
      moodHistory: moodEntries.slice(0, 20),
      mostPlayedSongs,
      recentlyPlayed: recentlyPlayed.slice(0, 12),
      latestRecap,
    })
  );
});
