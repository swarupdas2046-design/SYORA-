import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ExploreIcon,
  FaceScanIcon,
  MusicNoteIcon,
  PlayIcon,
  SparklesIcon,
} from "../../../components/Icons";
import TrackCard from "../../../components/TrackCard";
import { formatDuration } from "../../../utils/formatters";
import WhyThisSongModal from "../../../components/WhyThisSongModal";
import { getApiErrorMessage } from "../../../services/apiClient";
import {
  getGenresApi,
  getPlaylistsApi,
  getRecommendationsApi,
  getTrendingMusicApi,
  getVibeJournalApi,
} from "../../../services/musicApi";
import useAuth from "../../auth/hooks/useAuth";
import UseSong from "../hooks/UseSong";

const LISTENING_MODES = [
  {
    id: "focus",
    title: "Focus Mode",
    subtitle: "Concentration-friendly instrumental",
    accent: "bg-[#314C3B]/10 text-[#314C3B]",
  },
  {
    id: "chill",
    title: "Chill Mode",
    subtitle: "Warm acoustic & downtempo",
    accent: "bg-[#73856A]/15 text-[#314C3B]",
  },
  {
    id: "workout",
    title: "Workout Mode",
    subtitle: "High-tempo driving rhythms",
    accent: "bg-[#C18B54]/15 text-[#9c642d]",
  },
  {
    id: "sleep",
    title: "Sleep Mode",
    subtitle: "Soft & peaceful ambience",
    accent: "bg-[#EEEAE0] text-[#20251F]",
  },
];

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

/**
 * Personalized SYORA Home Dashboard (`/home`).
 * Brings together Listening Modes, real Jamendo Mood-Based Playlists,
 * personalized recommendations, recently played history, trending tracks,
 * and favourite genres.
 */
const Home = () => {
  const { user, preferences } = useAuth();
  const { activeMood, activeMode, setActiveMode, playTrack } = UseSong();
  const navigate = useNavigate();

  const [recommendations, setRecommendations] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [trending, setTrending] = useState([]);
  const [discoveries, setDiscoveries] = useState([]);
  const [genres, setGenres] = useState([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modeLoading, setModeLoading] = useState("");
  const [error, setError] = useState("");
  const [selectedWhyTrack, setSelectedWhyTrack] = useState(null);

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      setLoading(true);
      setError("");
      try {
        const [recData, playlistData, trendData, discoveryData, genreData, journalData] =
          await Promise.all([
            getRecommendationsApi({ mood: activeMood || "calm", limit: 8 }),
            getPlaylistsApi(),
            getTrendingMusicApi({ limit: 8 }),
            getTrendingMusicApi({ sort: "releasedate", limit: 4 }),
            getGenresApi(),
            getVibeJournalApi("month").catch(() => null),
          ]);

        if (!active) return;
        setRecommendations(recData?.tracks || []);
        setPlaylists(playlistData?.playlists || []);
        setTrending(trendData?.tracks || []);
        setDiscoveries(discoveryData?.tracks || []);
        setGenres(genreData?.genres || []);
        setRecentlyPlayed(journalData?.recentlyPlayed?.slice(0, 5) || []);
      } catch (err) {
        if (!active) return;
        setError(
          getApiErrorMessage(
            err,
            "Unable to load Jamendo recommendations right now."
          )
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();
    return () => {
      active = false;
    };
  }, [activeMood]);

  const handleActivateMode = async (mode) => {
    setModeLoading(mode.id);
    setActiveMode(mode.id);
    try {
      const recData = await getRecommendationsApi({
        mood: activeMood || "calm",
        mode: mode.id,
        limit: 12,
      });
      const tracks = recData?.tracks || [];
      setRecommendations(tracks);
      if (tracks.length > 0) {
        playTrack(tracks[0], tracks, mode.title);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, `Could not load ${mode.title}.`));
    } finally {
      setModeLoading("");
    }
  };

  const handlePlayPlaylist = (playlist) => {
    if (!playlist?.tracks?.length) return;
    playTrack(playlist.tracks[0], playlist.tracks, playlist.title);
  };

  const firstName = (user?.name || "Listener").split(" ")[0];
  const favGenres = preferences?.favoriteGenres || [];

  return (
    <div className="space-y-8">
      {/* Greeting Header */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#73856A] uppercase">
            Listening Session · Curated For You
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#20251F] sm:text-4xl">
            {getGreeting()}, {firstName}.
          </h1>
          <p className="mt-1.5 text-sm text-[#73856A]">
            Ready to discover your next favourite sound?
          </p>
        </div>

        <Link
          to="/detect"
          className="inline-flex items-center gap-2.5 rounded-full border border-[#E3DFD5] bg-white px-4 py-2 text-xs font-semibold text-[#20251F] shadow-2xs transition hover:border-[#314C3B]"
        >
          <span className="h-2 w-2 rounded-full bg-[#314C3B]" />
          <span className="capitalize">
            Current Vibe: {activeMood}
            {activeMode ? ` · ${activeMode}` : ""}
          </span>
        </Link>
      </section>

      {/* Hero Section */}
      <section className="overflow-hidden rounded-3xl border border-[#E3DFD5] bg-white shadow-xs">
        <div className="grid items-center lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)]">
          <div className="p-6 sm:p-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEEAE0] px-3 py-1 text-[11px] font-semibold tracking-wider text-[#314C3B] uppercase">
              <SparklesIcon className="h-3.5 w-3.5 text-[#C18B54]" />
              Discover Your Vibe
            </span>

            <h2 className="mt-4 text-3xl leading-tight font-bold tracking-tight text-[#20251F] sm:text-4xl">
              Let your mood choose the music.
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#73856A]">
              Discover music that connects with your vibe. Estimate your facial
              expression, confirm how you feel, and stream curated Jamendo
              soundtracks tailored to your Personal Music DNA.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/detect"
                className="inline-flex items-center gap-2 rounded-xl bg-[#314C3B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#24392C]"
              >
                <FaceScanIcon className="h-4 w-4" />
                Start Face Detection
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-xl border border-[#E3DFD5] bg-[#F7F5EF] px-5 py-3 text-sm font-semibold text-[#20251F] transition hover:bg-[#EEEAE0]"
              >
                <ExploreIcon className="h-4 w-4" />
                Explore Music
              </Link>
            </div>
          </div>

          <div className="relative h-60 w-full bg-[#EEEAE0] lg:h-full lg:min-h-[300px]">
            <img
              src="/images/home-hero.jpg"
              alt="Relaxing with headphones in warm morning sunlight"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-[#C18B54]/40 bg-[#C18B54]/10 p-4 text-sm text-[#7a4b1e]"
        >
          {error}
        </div>
      )}

      {/* Listening Modes */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#20251F]">Quick Listening Modes</h2>
          <span className="text-xs text-[#73856A]">Works independently of camera</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {LISTENING_MODES.map((mode) => {
            const isActive = activeMode === mode.id;
            const isBusy = modeLoading === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => handleActivateMode(mode)}
                disabled={Boolean(modeLoading)}
                className={`flex items-center gap-3.5 rounded-2xl border p-4 text-left transition cursor-pointer ${
                  isActive
                    ? "border-[#314C3B] bg-[#314C3B] text-white shadow-sm"
                    : "border-[#E3DFD5] bg-white text-[#20251F] hover:border-[#73856A]"
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    isActive ? "bg-white/15 text-white" : mode.accent
                  }`}
                >
                  <MusicNoteIcon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold">
                    {isBusy ? "Loading…" : mode.title}
                  </p>
                  <p
                    className={`truncate text-xs ${
                      isActive ? "text-white/80" : "text-[#73856A]"
                    }`}
                  >
                    {mode.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Mood-Based Playlists (Real Jamendo collections) */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#20251F]">Mood-Based Playlists</h2>
            <p className="text-xs text-[#73856A]">
              Real Jamendo collections curated by mood tags and tempo
            </p>
          </div>
          <Link
            to="/explore"
            className="text-xs font-semibold text-[#314C3B] hover:underline"
          >
            View all
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-56 animate-pulse rounded-2xl border border-[#E3DFD5] bg-[#EEEAE0]/60"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {playlists.map((pl) => (
              <div
                key={pl.id}
                className="group flex flex-col justify-between rounded-2xl border border-[#E3DFD5] bg-white p-3.5 transition hover:border-[#73856A]"
              >
                <div>
                  <div className="relative mb-3 aspect-square overflow-hidden rounded-xl bg-[#EEEAE0]">
                    {pl.artworkUrl ? (
                      <img
                        src={pl.artworkUrl}
                        alt={pl.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#314C3B]">
                        <MusicNoteIcon className="h-8 w-8" />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => handlePlayPlaylist(pl)}
                      aria-label={`Play ${pl.title}`}
                      className="absolute right-2.5 bottom-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-[#314C3B] text-white shadow-md transition hover:scale-105 cursor-pointer"
                    >
                      <PlayIcon className="h-4 w-4 ml-0.5" />
                    </button>
                  </div>
                  <h3 className="text-sm font-bold text-[#20251F]">{pl.title}</h3>
                  <p className="mt-0.5 line-clamp-2 text-xs text-[#73856A]">
                    {pl.subtitle}
                  </p>
                </div>
                <p className="mt-2.5 text-xs font-medium text-[#73856A]">
                  {pl.trackCount} tracks · {Math.max(1, Math.round((pl.totalDurationSeconds || 0) / 60))} min
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recommended For You */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#20251F]">Recommended For You</h2>
            <p className="text-xs text-[#73856A]">
              Scored using your confirmed mood, Personal Music DNA, and feedback
            </p>
          </div>
          <Link
            to="/profile"
            className="text-xs font-semibold text-[#314C3B] hover:underline"
          >
            Edit Music DNA
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-2xl border border-[#E3DFD5] bg-[#EEEAE0]/60"
              />
            ))}
          </div>
        ) : recommendations.length === 0 ? (
          <div className="rounded-2xl border border-[#E3DFD5] bg-white p-6 text-sm text-[#73856A]">
            No matching Jamendo tracks were returned for these filters. Try updating your Music DNA or exploring another genre.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recommendations.slice(0, 4).map((track) => (
              <TrackCard
                key={track.providerTrackId}
                track={track}
                queue={recommendations}
                queueTitle="Recommended For You"
                onWhyThisSong={setSelectedWhyTrack}
              />
            ))}
          </div>
        )}
      </section>

      {/* Recently Played + Favourite Genres */}
      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)]">
        <div className="rounded-2xl border border-[#E3DFD5] bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#20251F]">Recently Played</h2>
            <Link
              to="/journal"
              className="text-xs font-semibold text-[#314C3B] hover:underline"
            >
              Open Vibe Journal
            </Link>
          </div>

          {recentlyPlayed.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E3DFD5] bg-[#F7F5EF] p-6 text-center">
              <p className="text-sm font-semibold text-[#20251F]">
                No listening history yet
              </p>
              <p className="mt-1 text-xs text-[#73856A]">
                Play any track above or run Face Detection to start building your Vibe Journal.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentlyPlayed.map((item, idx) => (
                <div
                  key={`${item.providerTrackId}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#E3DFD5]/80 bg-[#F7F5EF]/60 px-3.5 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {item.artworkUrl ? (
                      <img
                        src={item.artworkUrl}
                        alt=""
                        className="h-10 w-10 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEEAE0] text-[#314C3B]">
                        <MusicNoteIcon className="h-4 w-4" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#20251F]">
                        {item.title}
                      </p>
                      <p className="truncate text-xs text-[#73856A]">{item.artist}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#73856A]">
                    {item.moodTag && (
                      <span className="rounded-full bg-white px-2.5 py-0.5 capitalize border border-[#E3DFD5]">
                        {item.moodTag}
                      </span>
                    )}
                    <span className="tabular-nums">
                      {formatDuration(item.durationSeconds)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Popular & Favourite Genres */}
        <div className="space-y-4 rounded-2xl border border-[#E3DFD5] bg-white p-5">
          <div>
            <h2 className="text-lg font-bold text-[#20251F]">Favourite Genres</h2>
            <p className="text-xs text-[#73856A]">
              From your Personal Music DNA
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {(favGenres.length > 0 ? favGenres : ["ambient", "acoustic"]).map(
                (genre) => (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => navigate(`/explore?genre=${encodeURIComponent(genre)}`)}
                    className="rounded-full bg-[#314C3B] px-3.5 py-1.5 text-xs font-semibold capitalize text-white transition hover:bg-[#24392C] cursor-pointer"
                  >
                    {genre}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="border-t border-[#E3DFD5] pt-4">
            <h3 className="text-sm font-bold text-[#20251F]">Popular Music Genres</h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {genres.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => navigate(`/explore?genre=${encodeURIComponent(g.id)}`)}
                  className="rounded-full border border-[#E3DFD5] bg-[#F7F5EF] px-3 py-1 text-xs font-medium text-[#20251F] transition hover:border-[#314C3B] hover:text-[#314C3B] cursor-pointer"
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Trending Tracks & New Discoveries */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 text-lg font-bold text-[#20251F]">Trending Tracks</h2>
          <div className="space-y-2.5">
            {trending.slice(0, 4).map((track) => (
              <TrackCard
                key={track.providerTrackId}
                track={track}
                queue={trending}
                queueTitle="Trending on Jamendo"
                variant="row"
                onWhyThisSong={setSelectedWhyTrack}
              />
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-3 text-lg font-bold text-[#20251F]">New Discoveries</h2>
          <div className="space-y-2.5">
            {discoveries.slice(0, 4).map((track) => (
              <TrackCard
                key={track.providerTrackId}
                track={track}
                queue={discoveries}
                queueTitle="New Jamendo Releases"
                variant="row"
                onWhyThisSong={setSelectedWhyTrack}
              />
            ))}
          </div>
        </div>
      </section>

      <WhyThisSongModal
        track={selectedWhyTrack}
        onClose={() => setSelectedWhyTrack(null)}
      />
    </div>
  );
};

export default Home;
