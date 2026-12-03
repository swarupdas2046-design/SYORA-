import ApiError from "../utils/apiError.js";

const JAMENDO_TRACKS_ENDPOINT = "https://api.jamendo.com/v3.0/tracks/";
const REQUEST_TIMEOUT_MS = 9000;
const MAX_CACHE_ENTRIES = 80;
const CACHE_TTL_MS = 90 * 1000; // Short-lived 90s catalog cache; stream URLs are resolved fresh per track

// In-memory TTL cache for short-lived catalog metadata only (never persisted to disk/DB)
const catalogCache = new Map();

/**
 * Reads the Jamendo Client ID strictly from backend environment variables.
 * Never logs or exposes this credential in responses or error messages.
 *
 * @returns {string}
 */
const getClientId = () => {
  const clientId = process.env.JAMENDO_CLIENT_ID?.trim();
  if (!clientId) {
    throw new ApiError(
      "Music catalogue service is not configured. Missing JAMENDO_CLIENT_ID in backend environment.",
      503
    );
  }
  return clientId;
};

/**
 * Normalizes a raw Jamendo track object into SYORA's internal track format.
 * Only maps fields actually returned by Jamendo; missing metadata stays empty/null
 * rather than being fabricated.
 *
 * Returns `null` if the track lacks a permitted streaming URL or Creative Commons
 * licence URL so unverified or non-streamable tracks are excluded from playback.
 *
 * @param {Object} rawTrack - Raw item from Jamendo `/v3.0/tracks/` response.
 * @returns {Object|null} Normalized SYORA track object or null if unplayable/unlicensed.
 */
export const normalizeJamendoTrack = (rawTrack) => {
  if (!rawTrack || !rawTrack.id) return null;

  // Compliance check: require both a streaming URL and an explicit licence URL
  const streamingUrl = typeof rawTrack.audio === "string" ? rawTrack.audio.trim() : "";
  const licenseUrl =
    typeof rawTrack.license_ccurl === "string" ? rawTrack.license_ccurl.trim() : "";

  if (!streamingUrl || !licenseUrl) {
    return null;
  }

  const musicInfo = rawTrack.musicinfo || {};
  const tagsObj = musicInfo.tags || {};

  const genreTags = Array.isArray(tagsObj.genres)
    ? tagsObj.genres.filter(Boolean).map((tag) => String(tag).toLowerCase())
    : [];

  const moodTags = Array.isArray(tagsObj.vartags)
    ? tagsObj.vartags.filter(Boolean).map((tag) => String(tag).toLowerCase())
    : [];

  const instrumentTags = Array.isArray(tagsObj.instruments)
    ? tagsObj.instruments.filter(Boolean).map((tag) => String(tag).toLowerCase())
    : [];

  const artworkUrl =
    rawTrack.album_image || rawTrack.image || "";

  return {
    provider: "jamendo",
    providerName: "Jamendo",
    providerTrackId: String(rawTrack.id),
    title: rawTrack.name || "Untitled Track",
    artist: rawTrack.artist_name || "Independent Artist",
    artistId: rawTrack.artist_id ? String(rawTrack.artist_id) : "",
    album: rawTrack.album_name || "",
    albumId: rawTrack.album_id ? String(rawTrack.album_id) : "",
    releaseDate: rawTrack.releasedate || "",
    artworkUrl,
    genreTags,
    moodTags,
    instrumentTags,
    language: typeof musicInfo.lang === "string" ? musicInfo.lang.toLowerCase() : "",
    speed: typeof musicInfo.speed === "string" ? musicInfo.speed.toLowerCase() : "",
    vocalInstrumental:
      typeof musicInfo.vocalinstrumental === "string"
        ? musicInfo.vocalinstrumental.toLowerCase()
        : "",
    acousticElectric:
      typeof musicInfo.acousticelectric === "string"
        ? musicInfo.acousticelectric.toLowerCase()
        : "",
    duration: Number(rawTrack.duration) || 0,
    // Strictly use Jamendo's documented `audio` stream URL, never `audiodownload`
    streamingUrl,
    providerTrackUrl: rawTrack.shareurl || rawTrack.shorturl || "",
    shortUrl: rawTrack.shorturl || "",
    licenseUrl,
    licenses: rawTrack.licenses || null,
  };
};

/**
 * Generates a deterministic cache key from sanitized query parameters
 * (excluding client_id so credentials never appear in memory keys).
 */
const buildCacheKey = (params) => {
  const sortedEntries = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .sort(([a], [b]) => a.localeCompare(b));
  return JSON.stringify(sortedEntries);
};

const readCache = (key) => {
  const entry = catalogCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    catalogCache.delete(key);
    return null;
  }
  return entry.data;
};

const writeCache = (key, data) => {
  if (catalogCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = catalogCache.keys().next().value;
    catalogCache.delete(oldestKey);
  }
  catalogCache.set(key, {
    data,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
};

/**
 * Queries the official Jamendo v3.0 `/tracks/` endpoint from the backend.
 * Enforces parameter limits, timeouts, error translation, and track normalization.
 *
 * @param {Object} options - Jamendo query filters.
 * @param {boolean} [options.bypassCache=false] - Skip short-lived cache (e.g. for fresh stream resolution).
 * @returns {Promise<{tracks: Array, totalCount: number, hasMore: boolean}>}
 */
export const fetchJamendoTracks = async (options = {}) => {
  const clientId = getClientId();
  const {
    search,
    namesearch,
    tags,
    fuzzytags,
    lang,
    speed,
    artist_name,
    album_name,
    vocalinstrumental,
    acousticelectric,
    order = "popularity_total",
    limit = 20,
    offset = 0,
    id,
    bypassCache = false,
  } = options;

  // Enforce documented Jamendo maximum limit of 200
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 200);
  const safeOffset = Math.max(Number(offset) || 0, 0);

  const queryParams = {
    format: "json",
    limit: String(safeLimit),
    offset: String(safeOffset),
    audioformat: "mp32",
    include: "licenses musicinfo",
    imagesize: "500",
    order,
  };

  if (id) queryParams.id = String(id);
  if (search) queryParams.search = String(search).trim();
  if (namesearch) queryParams.namesearch = String(namesearch).trim();
  if (tags) queryParams.tags = String(tags).trim();
  if (fuzzytags) queryParams.fuzzytags = String(fuzzytags).trim();
  if (lang) queryParams.lang = String(lang).trim().toLowerCase();
  if (speed) queryParams.speed = String(speed).trim().toLowerCase();
  if (artist_name) queryParams.artist_name = String(artist_name).trim();
  if (album_name) queryParams.album_name = String(album_name).trim();
  if (vocalinstrumental) {
    queryParams.vocalinstrumental = String(vocalinstrumental).trim().toLowerCase();
  }
  if (acousticelectric) {
    queryParams.acousticelectric = String(acousticelectric).trim().toLowerCase();
  }

  const cacheKey = buildCacheKey(queryParams);
  if (!bypassCache) {
    const cached = readCache(cacheKey);
    if (cached) return cached;
  }

  const requestUrl = new URL(JAMENDO_TRACKS_ENDPOINT);
  requestUrl.searchParams.set("client_id", clientId);
  for (const [key, value] of Object.entries(queryParams)) {
    requestUrl.searchParams.set(key, value);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response;
  try {
    response = await fetch(requestUrl.toString(), {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new ApiError(
        "Music provider took too long to respond. Please try again in a moment.",
        504
      );
    }
    throw new ApiError(
      "Unable to reach the Jamendo music service right now. Check your network connection.",
      503
    );
  } finally {
    clearTimeout(timeoutId);
  }

  if (response.status === 429) {
    throw new ApiError(
      "Music catalogue rate limit reached. Please wait a moment before searching again.",
      429
    );
  }

  if (!response.ok) {
    throw new ApiError(
      `Music provider returned an unexpected status (${response.status}).`,
      502
    );
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError("Received an invalid response from the music provider.", 502);
  }

  // Jamendo reports API-level errors in `headers.status` and `headers.code`
  const apiStatus = payload?.headers?.status;
  const apiCode = Number(payload?.headers?.code ?? 0);

  if (apiStatus === "failed" || apiCode !== 0) {
    if (apiCode === 5 || apiCode === 4) {
      throw new ApiError(
        "Jamendo API authentication failed. Please verify JAMENDO_CLIENT_ID on the server.",
        502
      );
    }
    if (apiCode === 22) {
      throw new ApiError(
        "Jamendo API rate limit exceeded. Please try again shortly.",
        429
      );
    }
    throw new ApiError(
      "Unable to retrieve tracks from Jamendo right now.",
      502
    );
  }

  const rawResults = Array.isArray(payload?.results) ? payload.results : [];
  const tracks = rawResults.map(normalizeJamendoTrack).filter(Boolean);

  // Never forward `payload.headers` to callers because `headers.next` echoes `client_id`
  const result = {
    tracks,
    totalCount: Number(payload?.headers?.results_count) || tracks.length,
    hasMore: Boolean(payload?.headers?.next) && rawResults.length >= safeLimit,
  };

  if (!bypassCache) {
    writeCache(cacheKey, result);
  }

  return result;
};

/**
 * Fetches a single track directly from Jamendo by its provider ID without caching,
 * ensuring the returned `streamingUrl` is fresh when playback starts or recovers.
 *
 * @param {string} trackId - Jamendo track ID.
 * @returns {Promise<Object>} Normalized SYORA track object.
 */
export const fetchJamendoTrackById = async (trackId) => {
  const cleanId = String(trackId || "").trim();
  if (!/^\d+$/.test(cleanId)) {
    throw new ApiError("Invalid track identifier.", 400);
  }

  const { tracks } = await fetchJamendoTracks({
    id: cleanId,
    limit: 1,
    bypassCache: true,
  });

  if (!tracks.length) {
    throw new ApiError(
      "This track is currently unavailable or lacks verifiable streaming permissions.",
      404
    );
  }

  return tracks[0];
};

/**
 * Batch-fetches multiple tracks by Jamendo IDs (e.g. for Favorites or History).
 *
 * @param {string[]} trackIds - Array of Jamendo track IDs.
 * @returns {Promise<Object[]>} Normalized available tracks.
 */
export const fetchJamendoTracksByIds = async (trackIds = []) => {
  const cleanIds = [...new Set(trackIds.map((id) => String(id).trim()).filter((id) => /^\d+$/.test(id)))];
  if (!cleanIds.length) return [];

  // Jamendo accepts space-separated IDs in the `id` query parameter (up to 200)
  const { tracks } = await fetchJamendoTracks({
    id: cleanIds.slice(0, 100).join(" "),
    limit: Math.min(cleanIds.length, 100),
    bypassCache: true,
  });

  return tracks;
};
