import { fetchJamendoTracks } from "./jamendo.service.js";

/**
 * Configurable scoring weights for SYORA's transparent rule-based
 * recommendation engine. These are starting weights (total = 100),
 * not clinical measurements of emotional accuracy.
 */
export const RECOMMENDATION_WEIGHTS = {
  mood: 40,
  genre: 20,
  language: 15,
  energy: 20,
  feedback: 5,
};

/**
 * Ordered Jamendo `speed` categories used for Vibe Intensity heuristics
 * and MoodShift progression construction.
 */
export const SPEED_ORDER = ["verylow", "low", "medium", "high", "veryhigh"];

/**
 * Maps each supported SYORA mood to relevant Jamendo `fuzzytags` and
 * descriptive target speed hints.
 */
export const MOOD_QUERY_MAP = {
  happy: {
    label: "Happy",
    fuzzytags: "happy+upbeat+pop+indie+sunny",
    relatedTags: ["happy", "upbeat", "cheerful", "sunny", "bright", "feelgood", "positive", "pop", "funk", "dance"],
    targetSpeeds: ["medium", "high"],
  },
  sad: {
    label: "Sad",
    fuzzytags: "sad+melancholy+piano+acoustic+emotional",
    relatedTags: ["sad", "melancholy", "melancholic", "emotional", "soft", "piano", "acoustic", "ballad", "ambient"],
    targetSpeeds: ["verylow", "low"],
  },
  calm: {
    label: "Calm",
    fuzzytags: "calm+ambient+chillout+acoustic+peaceful",
    relatedTags: ["calm", "ambient", "chill", "chillout", "peaceful", "relaxing", "meditation", "soft", "acoustic", "piano"],
    targetSpeeds: ["verylow", "low"],
  },
  neutral: {
    label: "Neutral",
    fuzzytags: "indie+lofi+chillout+acoustic+jazz",
    relatedTags: ["indie", "lofi", "chill", "acoustic", "jazz", "easy", "groove", "instrumental"],
    targetSpeeds: ["low", "medium"],
  },
  energetic: {
    label: "Energetic",
    fuzzytags: "energetic+electronic+rock+dance+workout",
    relatedTags: ["energetic", "energy", "electronic", "rock", "dance", "upbeat", "fast", "driving", "workout", "house"],
    targetSpeeds: ["high", "veryhigh"],
  },
  surprised: {
    label: "Surprised",
    fuzzytags: "electronic+cinematic+funk+jazz+experimental",
    relatedTags: ["cinematic", "electronic", "funk", "jazz", "groovy", "bright", "dynamic", "experimental"],
    targetSpeeds: ["medium", "high"],
  },
};

/**
 * Maps SYORA's four Listening Modes to Jamendo query constraints.
 */
export const LISTENING_MODE_CONFIG = {
  focus: {
    id: "focus",
    title: "Focus Mode",
    description: "Concentration-friendly instrumental and steady acoustic textures.",
    fuzzytags: "ambient+instrumental+piano+classical+study",
    relatedTags: ["ambient", "instrumental", "piano", "classical", "study", "focus", "minimal"],
    targetSpeeds: ["verylow", "low", "medium"],
    vocalinstrumental: "instrumental",
    defaultIntensity: 35,
  },
  chill: {
    id: "chill",
    title: "Chill Mode",
    description: "Relaxed listening with warm acoustic, lo-fi, and downtempo grooves.",
    fuzzytags: "chillout+lofi+acoustic+downtempo+jazz",
    relatedTags: ["chill", "chillout", "lofi", "acoustic", "downtempo", "jazz", "warm"],
    targetSpeeds: ["verylow", "low", "medium"],
    defaultIntensity: 38,
  },
  workout: {
    id: "workout",
    title: "Workout Mode",
    description: "High-tempo electronic, rock, and driving beats to keep momentum up.",
    fuzzytags: "energetic+electronic+rock+dance+workout",
    relatedTags: ["energetic", "electronic", "rock", "dance", "workout", "house", "driving"],
    targetSpeeds: ["high", "veryhigh"],
    defaultIntensity: 84,
  },
  sleep: {
    id: "sleep",
    title: "Sleep Mode",
    description: "Soft, unhurried, and peaceful soundscapes for winding down.",
    fuzzytags: "sleep+meditation+ambient+soft+piano",
    relatedTags: ["sleep", "meditation", "ambient", "soft", "piano", "peaceful", "calm"],
    targetSpeeds: ["verylow", "low"],
    vocalinstrumental: "instrumental",
    defaultIntensity: 18,
  },
};

/**
 * Converts a 0–100 Vibe Intensity slider value into an application heuristic
 * mapping to Jamendo `speed` categories and human-readable label.
 *
 * Note: Jamendo's `speed` field is a coarse category (`verylow`..`veryhigh`),
 * not a numerical BPM measurement.
 *
 * @param {number} intensity - Slider value from 0 to 100.
 * @returns {{value: number, label: string, targetSpeeds: string[], primarySpeed: string}}
 */
export const mapVibeIntensityToSpeedHeuristic = (intensity = 50) => {
  const clamped = Math.min(Math.max(Number(intensity) || 50, 0), 100);

  if (clamped <= 34) {
    return {
      value: clamped,
      label: "Relaxed",
      targetSpeeds: ["verylow", "low"],
      primarySpeed: clamped <= 16 ? "verylow" : "low",
    };
  }

  if (clamped <= 69) {
    return {
      value: clamped,
      label: "Balanced",
      targetSpeeds: ["low", "medium", "high"],
      primarySpeed: "medium",
    };
  }

  return {
    value: clamped,
    label: "Energetic",
    targetSpeeds: ["high", "veryhigh"],
    primarySpeed: clamped >= 86 ? "veryhigh" : "high",
  };
};

/**
 * Scores a single normalized Jamendo track against the user's confirmed mood,
 * Personal Music DNA preferences, Vibe Intensity, Listening Mode, and feedback.
 *
 * Missing-metadata rule: Unknown fields (missing language, missing speed, empty tags)
 * are never punished as mismatches; we normalize across evaluated factors and only
 * cite actual matched criteria in `whyThisSong`.
 *
 * @param {Object} track - Normalized Jamendo track.
 * @param {Object} context - Active recommendation parameters & user history.
 * @returns {Object} Scored track with `matchScore` and `whyThisSong` details.
 */
export const scoreTrack = (track, context) => {
  const {
    confirmedMood = "calm",
    listeningMode = "",
    vibeIntensity = 50,
    preferences = {},
    likedIds = new Set(),
    dislikedIds = new Set(),
  } = context;

  const trackId = track.providerTrackId;
  const allTags = [...track.genreTags, ...track.moodTags, ...track.instrumentTags];
  const matchingFactors = [];
  const explanationReasons = [];

  let earnedPoints = 0;
  let availableWeight = 0;

  // 1. Mood & Listening Mode compatibility (40 points)
  const moodConfig = MOOD_QUERY_MAP[confirmedMood] || MOOD_QUERY_MAP.calm;
  const modeConfig = LISTENING_MODE_CONFIG[listeningMode];
  const desiredTags = new Set([
    ...moodConfig.relatedTags,
    ...(modeConfig?.relatedTags || []),
  ]);

  if (allTags.length > 0) {
    availableWeight += RECOMMENDATION_WEIGHTS.mood;
    const matchedMoodTags = allTags.filter((tag) => desiredTags.has(tag));
    if (matchedMoodTags.length > 0) {
      // Scale partial to full credit based on how many mood/mode tags align
      const ratio = Math.min(1, 0.65 + matchedMoodTags.length * 0.15);
      earnedPoints += RECOMMENDATION_WEIGHTS.mood * ratio;
      if (modeConfig) {
        matchingFactors.push(`${modeConfig.title}`);
      }
      matchingFactors.push(`Mood: ${moodConfig.label}`);
      explanationReasons.push(
        `tagged with ${matchedMoodTags.slice(0, 2).join(" & ")} matching your ${moodConfig.label.toLowerCase()} vibe`
      );
    } else {
      // Partial baseline if speed aligns with the mood even without explicit vartag text
      if (track.speed && moodConfig.targetSpeeds.includes(track.speed)) {
        earnedPoints += RECOMMENDATION_WEIGHTS.mood * 0.55;
        matchingFactors.push(`Mood Pace: ${moodConfig.label}`);
        explanationReasons.push(`its ${track.speed} tempo fits a ${moodConfig.label.toLowerCase()} session`);
      }
    }
  }

  // 2. Genre compatibility (20 points)
  const preferredGenres = (preferences.favoriteGenres || []).map((g) => g.toLowerCase());
  if (preferredGenres.length > 0 && track.genreTags.length > 0) {
    availableWeight += RECOMMENDATION_WEIGHTS.genre;
    const matchedGenres = track.genreTags.filter((g) =>
      preferredGenres.some((pref) => g.includes(pref) || pref.includes(g))
    );
    if (matchedGenres.length > 0) {
      earnedPoints += RECOMMENDATION_WEIGHTS.genre;
      matchingFactors.push(`Genre: ${matchedGenres[0]}`);
      explanationReasons.push(`matches your preferred ${matchedGenres[0]} genre`);
    }
  }

  // 3. Language compatibility (15 points)
  const preferredLanguages = (preferences.preferredLanguages || []).map((l) => l.toLowerCase());
  if (preferredLanguages.length > 0 && track.language) {
    availableWeight += RECOMMENDATION_WEIGHTS.language;
    if (preferredLanguages.includes(track.language)) {
      earnedPoints += RECOMMENDATION_WEIGHTS.language;
      matchingFactors.push(`Language: ${track.language.toUpperCase()}`);
      explanationReasons.push(`matches your preferred language (${track.language.toUpperCase()})`);
    }
  }

  // 4. Energy / Vibe Intensity compatibility (20 points)
  const intensityInfo = mapVibeIntensityToSpeedHeuristic(vibeIntensity);
  if (track.speed) {
    availableWeight += RECOMMENDATION_WEIGHTS.energy;
    if (track.speed === intensityInfo.primarySpeed) {
      earnedPoints += RECOMMENDATION_WEIGHTS.energy;
      matchingFactors.push(`${intensityInfo.label} Energy`);
      explanationReasons.push(`its ${track.speed} pace aligns with your ${intensityInfo.label.toLowerCase()} energy setting`);
    } else if (intensityInfo.targetSpeeds.includes(track.speed)) {
      earnedPoints += RECOMMENDATION_WEIGHTS.energy * 0.8;
      matchingFactors.push(`${intensityInfo.label} Energy`);
      explanationReasons.push(`fits inside your ${intensityInfo.label.toLowerCase()} energy range`);
    }
  }

  // 5. Positive user feedback (5 points) — skipped tracks are never penalized
  availableWeight += RECOMMENDATION_WEIGHTS.feedback;
  if (likedIds.has(trackId)) {
    earnedPoints += RECOMMENDATION_WEIGHTS.feedback;
    matchingFactors.push("Previously Liked");
    explanationReasons.push("you liked this track previously");
  }

  // Normalize score cleanly to 0–100 based only on fields actually present
  let normalizedScore =
    availableWeight > 0 ? Math.round((earnedPoints / availableWeight) * 100) : 70;

  // Apply gentle boost for favorite artists from Personal Music DNA
  const favoriteArtists = (preferences.favoriteArtists || []).map((a) => a.toLowerCase());
  if (favoriteArtists.some((fav) => track.artist.toLowerCase().includes(fav))) {
    normalizedScore = Math.min(100, normalizedScore + 8);
    matchingFactors.push("Favourite Artist");
    explanationReasons.push(`by ${track.artist}, one of your favourite artists`);
  }

  // Heavily penalize explicitly disliked tracks
  if (dislikedIds.has(trackId)) {
    normalizedScore = Math.max(0, normalizedScore - 60);
  }

  const summaryText =
    explanationReasons.length > 0
      ? `SYORA selected this track because ${explanationReasons.join(", ")}.`
      : `SYORA included this Jamendo track from the ${moodConfig.label.toLowerCase()} discovery catalogue based on available metadata.`;

  return {
    ...track,
    matchScore: normalizedScore,
    whyThisSong: {
      summary: summaryText,
      factors: matchingFactors.length > 0 ? matchingFactors : ["Catalogue Discovery"],
      metadataAvailable: {
        hasMoodOrGenreTags: allTags.length > 0,
        hasLanguage: Boolean(track.language),
        hasSpeed: Boolean(track.speed),
      },
    },
  };
};

/**
 * Constructs a gradual MoodShift progression when the user asks to
 * "Change My Mood" (e.g., Calm -> Soft Upbeat -> Medium -> High Energy).
 * Only builds steps supported by real Jamendo `speed` metadata and reports
 * honestly when intermediate tiers are unavailable.
 */
const buildMoodShiftPlaylist = (scoredTracks, confirmedMood, shiftDirection) => {
  const directionTargets = {
    energetic: {
      label: "More energetic",
      speeds: ["low", "medium", "high", "veryhigh"],
      targetMood: "energetic",
    },
    relaxed: {
      label: "More relaxed",
      speeds: ["high", "medium", "low", "verylow"],
      targetMood: "calm",
    },
    cheerful: {
      label: "More cheerful",
      speeds: ["low", "medium", "high"],
      targetMood: "happy",
    },
    focused: {
      label: "More focused",
      speeds: ["medium", "low", "verylow"],
      targetMood: "calm",
    },
  };

  const target = directionTargets[shiftDirection];
  if (!target) {
    return {
      tracks: scoredTracks,
      shiftInfo: {
        mode: "match",
        label: "Match My Mood",
        progressionSteps: [],
        isPartialProgression: false,
        note: "Curated to stay aligned with your confirmed mood.",
      },
    };
  }

  const buckets = new Map(target.speeds.map((speed) => [speed, []]));
  const unknownSpeedTracks = [];

  for (const track of scoredTracks) {
    if (track.speed && buckets.has(track.speed)) {
      buckets.get(track.speed).push(track);
    } else {
      unknownSpeedTracks.push(track);
    }
  }

  const orderedTracks = [];
  const populatedSteps = [];
  const missingSteps = [];

  for (const speed of target.speeds) {
    const bucket = buckets.get(speed) || [];
    if (bucket.length > 0) {
      populatedSteps.push(speed);
      orderedTracks.push(
        ...bucket.slice(0, 4).map((t, index) => ({
          ...t,
          shiftStage: `${speed.toUpperCase()} (${orderedTracks.length + index + 1})`,
        }))
      );
    } else {
      missingSteps.push(speed);
    }
  }

  // Append remaining tracks so the queue remains rich
  const usedIds = new Set(orderedTracks.map((t) => t.providerTrackId));
  for (const track of [...scoredTracks, ...unknownSpeedTracks]) {
    if (!usedIds.has(track.providerTrackId)) {
      orderedTracks.push(track);
      usedIds.add(track.providerTrackId);
    }
  }

  const isPartial = populatedSteps.length < 2 || missingSteps.length > 0;
  const note =
    populatedSteps.length >= 2
      ? missingSteps.length === 0
        ? `Gradual ${target.label.toLowerCase()} transition built across Jamendo speed tiers: ${populatedSteps.join(" → ")}.`
        : `Partial transition built across available speed tiers (${populatedSteps.join(" → ")}). Some intermediate speed metadata (${missingSteps.join(", ")}) was unavailable in the current results.`
      : `Could not construct a multi-step speed progression because returned tracks lacked varied Jamendo speed metadata; showing best ${target.label.toLowerCase()} matches instead.`;

  return {
    tracks: orderedTracks,
    shiftInfo: {
      mode: "change",
      direction: shiftDirection,
      label: target.label,
      fromMood: confirmedMood,
      targetMood: target.targetMood,
      progressionSteps: populatedSteps,
      isPartialProgression: isPartial,
      note,
    },
  };
};

/**
 * Generates personalized music recommendations using real Jamendo catalogue tracks
 * and SYORA's transparent rule-based scoring engine.
 *
 * @param {Object} params - Recommendation inputs.
 * @returns {Promise<Object>} Ranked tracks, heuristic metadata, and MoodShift details.
 */
export const getRecommendations = async ({
  confirmedMood = "calm",
  listeningMode = "",
  shiftDirection = "match",
  vibeIntensity,
  preferences = {},
  likedIds = new Set(),
  dislikedIds = new Set(),
  limit = 16,
  offset = 0,
}) => {
  const modeConfig = LISTENING_MODE_CONFIG[listeningMode];
  const moodKey = MOOD_QUERY_MAP[confirmedMood] ? confirmedMood : "calm";
  const moodConfig = MOOD_QUERY_MAP[moodKey];

  const effectiveIntensity =
    vibeIntensity !== undefined && vibeIntensity !== null
      ? Number(vibeIntensity)
      : modeConfig?.defaultIntensity ?? preferences.energyLevel ?? 50;

  const intensityHeuristic = mapVibeIntensityToSpeedHeuristic(effectiveIntensity);

  // Combine mood/mode fuzzytags with user's top favorite genre if helpful
  const baseFuzzyTags = modeConfig ? modeConfig.fuzzytags : moodConfig.fuzzytags;
  const topGenre = preferences.favoriteGenres?.[0];
  const queryTags =
    topGenre && !baseFuzzyTags.includes(topGenre.toLowerCase())
      ? `${baseFuzzyTags}+${topGenre.toLowerCase()}`
      : baseFuzzyTags;

  const primaryLang =
    preferences.preferredLanguages?.length === 1
      ? preferences.preferredLanguages[0]
      : undefined;

  // When changing mood, fetch without strict single speed filter so we can build a progression
  const fetchLimit = Math.min(Math.max(Number(limit) * 2, 30), 60);

  let catalogResult = await fetchJamendoTracks({
    fuzzytags: queryTags,
    lang: primaryLang,
    vocalinstrumental: modeConfig?.vocalinstrumental,
    order: "popularity_week",
    limit: fetchLimit,
    offset,
  });

  // Broaden query automatically if a strict language+tag combo returned zero results
  if (catalogResult.tracks.length === 0) {
    catalogResult = await fetchJamendoTracks({
      fuzzytags: modeConfig ? modeConfig.fuzzytags : moodConfig.fuzzytags,
      order: "popularity_total",
      limit: fetchLimit,
      offset,
    });
  }

  // Deduplicate by Jamendo track ID
  const uniqueMap = new Map();
  for (const track of catalogResult.tracks) {
    if (!uniqueMap.has(track.providerTrackId)) {
      uniqueMap.set(track.providerTrackId, track);
    }
  }

  const scored = Array.from(uniqueMap.values())
    .map((track) =>
      scoreTrack(track, {
        confirmedMood: moodKey,
        listeningMode,
        vibeIntensity: effectiveIntensity,
        preferences,
        likedIds,
        dislikedIds,
      })
    )
    // Exclude strongly disliked tracks when alternatives exist
    .filter((track) => !dislikedIds.has(track.providerTrackId) || uniqueMap.size <= 3)
    .sort((a, b) => b.matchScore - a.matchScore);

  const shiftResult =
    shiftDirection && shiftDirection !== "match"
      ? buildMoodShiftPlaylist(scored, moodKey, shiftDirection)
      : {
          tracks: scored,
          shiftInfo: {
            mode: "match",
            label: "Match My Mood",
            progressionSteps: [],
            isPartialProgression: false,
            note: `Curated to match your ${moodConfig.label.toLowerCase()} mood.`,
          },
        };

  return {
    tracks: shiftResult.tracks.slice(0, limit),
    confirmedMood: moodKey,
    listeningMode: modeConfig ? modeConfig.id : "",
    vibeIntensity: intensityHeuristic,
    moodShift: shiftResult.shiftInfo,
    weights: RECOMMENDATION_WEIGHTS,
    hasMore: catalogResult.hasMore,
  };
};
