import apiClient from "./apiClient";

/**
 * Searches Jamendo tracks through SYORA's backend proxy.
 */
export const searchMusicApi = async (params = {}) => {
  const response = await apiClient.get("/music/search", { params });
  return response.data?.data;
};

/**
 * Requests rule-based recommendations tailored to confirmed mood,
 * Personal Music DNA, MoodShift, Vibe Intensity, and Listening Mode.
 */
export const getRecommendationsApi = async (params = {}) => {
  const response = await apiClient.get("/music/recommendations", { params });
  return response.data?.data;
};

/**
 * Fetches trending or newly released Jamendo tracks.
 */
export const getTrendingMusicApi = async (params = {}) => {
  const response = await apiClient.get("/music/trending", { params });
  return response.data?.data;
};

/**
 * Fetches supported genres/modes or tracks for a specific genre.
 */
export const getGenresApi = async (params = {}) => {
  const response = await apiClient.get("/music/genres", { params });
  return response.data?.data;
};

/**
 * Fetches featured mood-based playlists populated with real Jamendo tracks.
 */
export const getPlaylistsApi = async (params = {}) => {
  const response = await apiClient.get("/music/playlists", { params });
  return response.data?.data;
};

/**
 * Picks an unexpected real Jamendo track avoiding recent plays and dislikes.
 */
export const getSurpriseTrackApi = async () => {
  const response = await apiClient.get("/music/surprise");
  return response.data?.data;
};

/**
 * Resolves fresh Jamendo metadata and streaming URL for a single track ID.
 */
export const getTrackByIdApi = async (trackId) => {
  const response = await apiClient.get(`/music/tracks/${trackId}`);
  return response.data?.data;
};

/**
 * Personal Music DNA preferences APIs.
 */
export const getPreferencesApi = async () => {
  const response = await apiClient.get("/preferences");
  return response.data?.data;
};

export const updatePreferencesApi = async (preferences) => {
  const response = await apiClient.put("/preferences", preferences);
  return response.data?.data;
};

/**
 * Favorites APIs (stored as Jamendo ID references in MongoDB).
 */
export const getFavoritesApi = async () => {
  const response = await apiClient.get("/favorites");
  return response.data?.data;
};

export const addFavoriteApi = async (track) => {
  const response = await apiClient.post("/favorites", {
    providerTrackId: track.providerTrackId,
    artistName: track.artist,
    moodTag: track.moodTags?.[0] || track.genreTags?.[0] || "",
  });
  return response.data?.data;
};

export const removeFavoriteApi = async (trackId) => {
  const response = await apiClient.delete(`/favorites/${trackId}`);
  return response.data?.data;
};

/**
 * Feedback APIs (`like`, `dislike`, `skip`).
 */
export const getFeedbackSummaryApi = async () => {
  const response = await apiClient.get("/feedback");
  return response.data?.data;
};

export const recordFeedbackApi = async ({ providerTrackId, action, moodContext = "" }) => {
  const response = await apiClient.post("/feedback", {
    providerTrackId,
    action,
    moodContext,
  });
  return response.data?.data;
};

/**
 * Vibe Journal & Session Recap APIs.
 */
export const getVibeJournalApi = async (timeframe = "week") => {
  const response = await apiClient.get("/journal", { params: { timeframe } });
  return response.data?.data;
};

export const logMoodEntryApi = async (payload) => {
  const response = await apiClient.post("/journal/mood", payload);
  return response.data?.data;
};

export const recordTrackPlayApi = async (payload) => {
  const response = await apiClient.post("/journal/sessions/play", payload);
  return response.data?.data;
};

export const endListeningSessionApi = async () => {
  const response = await apiClient.post("/journal/sessions/end");
  return response.data?.data;
};
