import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { AuthContext } from "./authContext";
import { SongContext } from "./songContext";
import {
  addFavoriteApi,
  endListeningSessionApi,
  getFavoritesApi,
  getFeedbackSummaryApi,
  getTrackByIdApi,
  recordFeedbackApi,
  recordTrackPlayApi,
  removeFavoriteApi,
} from "../services/musicApi";

/**
 * Manages global music playback, active queue, shuffle/repeat,
 * user feedback, favorites sync, and persistent listening session tracking.
 *
 * Uses a single shared HTML5 `<audio>` reference owned by the Player component
 * so music keeps playing seamlessly while navigating across SYORA pages.
 */
const SongProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const audioRef = useRef(null);

  const [song, setSong] = useState(null);
  const [queue, setQueue] = useState([]);
  const [queueTitle, setQueueTitle] = useState("Curated Queue");
  const [loading, setLoading] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState("off"); // "off" | "all" | "one"
  const [playbackError, setPlaybackError] = useState("");
  const [isExpandedPlayer, setIsExpandedPlayer] = useState(false);

  const [activeMood, setActiveMood] = useState("calm");
  const [activeMode, setActiveMode] = useState("");
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [likedIds, setLikedIds] = useState(new Set());
  const [dislikedIds, setDislikedIds] = useState(new Set());
  const [latestRecap, setLatestRecap] = useState(null);
  const retriedTrackIdsRef = useRef(new Set());

  // Sync user's Favorites and Like/Dislike history whenever authentication changes
  useEffect(() => {
    let active = true;

    const loadUserMusicState = async () => {
      if (!user) {
        await Promise.resolve();
        if (!active) return;
        setFavoriteIds(new Set());
        setLikedIds(new Set());
        setDislikedIds(new Set());
        setSong(null);
        setQueue([]);
        setIsPlaying(false);
        return;
      }

      try {
        const [favData, feedbackData] = await Promise.all([
          getFavoritesApi(),
          getFeedbackSummaryApi(),
        ]);
        if (!active) return;
        setFavoriteIds(new Set(favData?.favoriteIds || []));
        setLikedIds(new Set(feedbackData?.likedIds || []));
        setDislikedIds(new Set(feedbackData?.dislikedIds || []));
      } catch {
        // Non-blocking: UI will retry on next user action
      }
    };

    loadUserMusicState();
    return () => {
      active = false;
    };
  }, [user]);

  /**
   * Starts playing a normalized Jamendo track and optionally replaces the queue.
   * Also persists playback telemetry into the active ListeningSession in MongoDB.
   */
  const playTrack = useCallback(
    async (track, nextQueue = null, nextQueueTitle = null) => {
      if (!track || !track.streamingUrl) {
        setPlaybackError("This track does not have a permitted streaming URL.");
        return;
      }

      setPlaybackError("");
      setSong(track);
      if (Array.isArray(nextQueue) && nextQueue.length > 0) {
        setQueue(nextQueue);
      } else {
        setQueue((prev) => {
          const exists = prev.some((t) => t.providerTrackId === track.providerTrackId);
          return exists ? prev : [track, ...prev];
        });
      }
      if (nextQueueTitle) setQueueTitle(nextQueueTitle);

      // Persist play event to MongoDB Vibe Journal session
      if (user && track.providerTrackId) {
        recordTrackPlayApi({
          providerTrackId: track.providerTrackId,
          title: track.title,
          artist: track.artist,
          artworkUrl: track.artworkUrl,
          genreTags: track.genreTags || [],
          moodTag: track.moodTags?.[0] || activeMood,
          durationSeconds: track.duration || 0,
          listenedSeconds: Math.min(track.duration || 120, 180),
          providerTrackUrl: track.providerTrackUrl || "",
          licenseUrl: track.licenseUrl || "",
          confirmedMood: activeMood,
          listeningMode: activeMode,
        }).catch(() => {});
      }

      // Attempt autoplay smoothly after React renders the new <audio src>
      requestAnimationFrame(async () => {
        const audio = audioRef.current;
        if (!audio) return;
        try {
          await audio.play();
          setIsPlaying(true);
        } catch {
          setIsPlaying(false);
        }
      });
    },
    [activeMode, activeMood, user]
  );

  /**
   * Resolves a fresh stream URL from Jamendo if an active stream URL fails or expires.
   * Retries at most once per track ID to prevent infinite error loops.
   */
  const handleStreamError = useCallback(async () => {
    setIsPlaying(false);
    if (!song?.providerTrackId) {
      setPlaybackError("We couldn’t play this track right now.");
      return;
    }

    if (retriedTrackIdsRef.current.has(song.providerTrackId)) {
      setPlaybackError(
        "Stream unavailable for this track on Jamendo. Try playing the next track."
      );
      return;
    }

    retriedTrackIdsRef.current.add(song.providerTrackId);
    try {
      const fresh = await getTrackByIdApi(song.providerTrackId);
      if (fresh?.track?.streamingUrl) {
        setSong(fresh.track);
        setPlaybackError("");
        return;
      }
    } catch {
      // Fall through to user-facing message
    }

    setPlaybackError(
      "This track is currently unavailable or its stream expired. Try another track."
    );
  }, [song]);

  /**
   * Advances to the next track in the queue (honoring shuffle and repeat).
   * If `isUserSkip` is true, records a neutral `skip` event (never treated as dislike).
   */
  const playNext = useCallback(
    (isUserSkip = false) => {
      if (isUserSkip && song?.providerTrackId && user) {
        recordFeedbackApi({
          providerTrackId: song.providerTrackId,
          action: "skip",
          moodContext: activeMood,
        }).catch(() => {});
      }

      if (!queue.length) return;

      if (repeatMode === "one" && !isUserSkip && audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
        return;
      }

      const currentIdx = queue.findIndex(
        (t) => t.providerTrackId === song?.providerTrackId
      );

      let nextIdx = 0;
      if (shuffle && queue.length > 1) {
        do {
          nextIdx = Math.floor(Math.random() * queue.length);
        } while (nextIdx === currentIdx);
      } else if (currentIdx >= 0 && currentIdx + 1 < queue.length) {
        nextIdx = currentIdx + 1;
      } else if (repeatMode === "all") {
        nextIdx = 0;
      } else {
        setIsPlaying(false);
        return;
      }

      playTrack(queue[nextIdx]);
    },
    [activeMood, playTrack, queue, repeatMode, shuffle, song, user]
  );

  const playPrevious = useCallback(() => {
    if (audioRef.current && audioRef.current.currentTime > 4) {
      audioRef.current.currentTime = 0;
      return;
    }
    if (!queue.length) return;
    const currentIdx = queue.findIndex(
      (t) => t.providerTrackId === song?.providerTrackId
    );
    const prevIdx = currentIdx > 0 ? currentIdx - 1 : queue.length - 1;
    playTrack(queue[prevIdx]);
  }, [playTrack, queue, song]);

  const toggleFavorite = useCallback(
    async (track) => {
      if (!track?.providerTrackId) return;
      const id = track.providerTrackId;
      const wasFav = favoriteIds.has(id);

      // Optimistic update with rollback on error
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (wasFav) next.delete(id);
        else next.add(id);
        return next;
      });

      try {
        if (wasFav) {
          await removeFavoriteApi(id);
          toast.info(`Removed "${track.title}" from Favorites`);
        } else {
          await addFavoriteApi(track);
          toast.success(`Saved "${track.title}" to Favorites`);
        }
      } catch {
        setFavoriteIds((prev) => {
          const rollback = new Set(prev);
          if (wasFav) rollback.add(id);
          else rollback.delete(id);
          return rollback;
        });
        toast.error("Could not update Favorites. Please try again.");
      }
    },
    [favoriteIds]
  );

  const sendFeedback = useCallback(
    async (track, action) => {
      if (!track?.providerTrackId || !["like", "dislike"].includes(action)) return;
      const id = track.providerTrackId;

      try {
        await recordFeedbackApi({
          providerTrackId: id,
          action,
          moodContext: activeMood,
        });

        if (action === "like") {
          setLikedIds((prev) => new Set(prev).add(id));
          setDislikedIds((prev) => {
            const next = new Set(prev);
            next.delete(id);
            return next;
          });
          toast.success("Feedback saved — SYORA will prioritize similar sounds.");
        } else {
          setDislikedIds((prev) => new Set(prev).add(id));
          setLikedIds((prev) => {
            const next = new Set(prev);
            next.delete(id);
            return next;
          });
          toast.info("Noted — SYORA will avoid recommending this track.");
        }
      } catch {
        toast.error("Unable to save feedback right now.");
      }
    },
    [activeMood]
  );

  const endCurrentSession = useCallback(async () => {
    try {
      const res = await endListeningSessionApi();
      if (res?.recap) {
        setLatestRecap(res.recap);
        toast.success("Listening session saved to your Vibe Journal.");
      } else {
        toast.info("Play at least one track first to create a session recap.");
      }
      return res?.recap || null;
    } catch {
      toast.error("Could not finalize listening session.");
      return null;
    }
  }, []);

  return (
    <SongContext.Provider
      value={{
        audioRef,
        song,
        setSong,
        queue,
        setQueue,
        queueTitle,
        setQueueTitle,
        loading,
        setLoading,
        isPlaying,
        setIsPlaying,
        currentTime,
        setCurrentTime,
        duration,
        setDuration,
        volume,
        setVolume,
        isMuted,
        setIsMuted,
        shuffle,
        setShuffle,
        repeatMode,
        setRepeatMode,
        playbackError,
        setPlaybackError,
        isExpandedPlayer,
        setIsExpandedPlayer,
        activeMood,
        setActiveMood,
        activeMode,
        setActiveMode,
        favoriteIds,
        likedIds,
        dislikedIds,
        latestRecap,
        setLatestRecap,
        playTrack,
        playNext,
        playPrevious,
        handleStreamError,
        toggleFavorite,
        sendFeedback,
        endCurrentSession,
      }}
    >
      {children}
    </SongContext.Provider>
  );
};

export default SongProvider;
