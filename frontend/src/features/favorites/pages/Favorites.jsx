import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { HeartIcon, MusicNoteIcon } from "../../../components/Icons";
import TrackCard from "../../../components/TrackCard";
import { getApiErrorMessage } from "../../../services/apiClient";
import {
  getFavoritesApi,
  getVibeJournalApi,
} from "../../../services/musicApi";
import UseSong from "../../home/hooks/UseSong";

const TABS = [
  { id: "all", label: "All" },
  { id: "songs", label: "Songs" },
  { id: "artists", label: "Artists" },
];

/**
 * My Favorites page (`/favorites`).
 * Fetches the user's saved Jamendo track IDs from MongoDB and resolves live
 * track details & streaming URLs from Jamendo via the backend.
 */
const Favorites = () => {
  const navigate = useNavigate();
  const { latestRecap, setLatestRecap, favoriteIds } = UseSong();

  const [tab, setTab] = useState("all");
  const [tracks, setTracks] = useState([]);
  const [artists, setArtists] = useState([]);
  const [warning, setWarning] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadFavorites = async () => {
      setLoading(true);
      setError("");
      try {
        const [favData, journalData] = await Promise.all([
          getFavoritesApi(),
          !latestRecap ? getVibeJournalApi("week").catch(() => null) : null,
        ]);

        if (!active) return;
        setTracks(favData?.tracks || []);
        setArtists(favData?.artists || []);
        setWarning(favData?.providerWarning || "");

        if (!latestRecap && journalData?.latestRecap) {
          setLatestRecap(journalData.latestRecap);
        }
      } catch (err) {
        if (!active) return;
        setError(getApiErrorMessage(err, "Unable to load your saved favorites."));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadFavorites();
    return () => {
      active = false;
    };
  }, [favoriteIds, latestRecap, setLatestRecap]);

  const recapMinutes = latestRecap
    ? Math.max(1, Math.round((latestRecap.durationSeconds || 0) / 60))
    : 0;

  return (
    <div className="space-y-8">
      {/* Header + Integrated Session Recap Banner */}
      <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.9fr)] lg:items-center">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#73856A] uppercase">
            Curated Collection
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#20251F]">
            My Favorites
          </h1>
          <p className="mt-1.5 text-sm text-[#73856A]">
            Saved Jamendo tracks and artists resolved fresh from the catalogue.
          </p>
        </div>

        {latestRecap && (
          <div className="rounded-2xl border border-[#E3DFD5] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold tracking-wider text-[#73856A] uppercase">
                Latest Session Recap
              </span>
              <span className="rounded-full bg-[#DCE7D7] px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#314C3B]">
                Confirmed Mood: {latestRecap.selectedMood || "calm"}
              </span>
            </div>
            <p className="mt-2 text-sm text-[#20251F]">
              {latestRecap.tracksPlayedCount} songs played · {recapMinutes} min
              listening time
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                to="/journal"
                className="rounded-lg border border-[#E3DFD5] bg-[#F7F5EF] px-3 py-1.5 text-xs font-semibold text-[#20251F] hover:bg-[#EEEAE0]"
              >
                View Journal
              </Link>
              <Link
                to="/explore"
                className="rounded-lg bg-[#314C3B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#24392C]"
              >
                Explore More Music
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                tab === t.id
                  ? "bg-[#314C3B] text-white"
                  : "border border-[#E3DFD5] bg-white text-[#20251F] hover:bg-[#EEEAE0]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <span className="text-xs text-[#73856A]">
          {tracks.length} saved tracks · {artists.length} artists
        </span>
      </div>

      {warning && (
        <div className="rounded-xl border border-[#C18B54]/40 bg-[#EEEAE0] p-3 text-xs text-[#7a4b1e]">
          {warning}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-[#C18B54]/40 bg-[#C18B54]/10 p-4 text-sm text-[#7a4b1e]"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-xl border border-[#E3DFD5] bg-[#EEEAE0]/60"
            />
          ))}
        </div>
      ) : tracks.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#E3DFD5] bg-white p-10 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EEEAE0] text-[#314C3B]">
            <HeartIcon className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-[#20251F]">No favorites saved yet</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#73856A]">
            Tap the heart icon on any track in Explore Music, Home, or Face
            Detection to save it here using its Jamendo track reference.
          </p>
          <Link
            to="/explore"
            className="mt-5 inline-flex rounded-xl bg-[#314C3B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#24392C]"
          >
            Discover Music
          </Link>
        </div>
      ) : (
        <>
          {(tab === "all" || tab === "songs") && (
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#20251F]">
                  01 / Favourite Songs
                </h2>
                <span className="text-xs text-[#73856A]">
                  {tracks.length} tracks
                </span>
              </div>
              <div className="space-y-2.5">
                {tracks.map((track) => (
                  <TrackCard
                    key={track.providerTrackId}
                    track={track}
                    queue={tracks}
                    queueTitle="My Favorites"
                    variant="row"
                  />
                ))}
              </div>
            </section>
          )}

          {(tab === "all" || tab === "artists") && artists.length > 0 && (
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#20251F]">
                  02 / Favourite Artists
                </h2>
                <span className="text-xs text-[#73856A]">
                  {artists.length} artists
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {artists.map((artist) => (
                  <button
                    key={artist.name}
                    type="button"
                    onClick={() =>
                      navigate(`/explore?q=${encodeURIComponent(artist.name)}`)
                    }
                    className="flex flex-col items-center rounded-2xl border border-[#E3DFD5] bg-white p-4 text-center transition hover:border-[#314C3B] cursor-pointer"
                  >
                    {artist.artworkUrl ? (
                      <img
                        src={artist.artworkUrl}
                        alt={artist.name}
                        className="mb-2.5 h-16 w-16 rounded-full object-cover border border-[#E3DFD5]"
                      />
                    ) : (
                      <div className="mb-2.5 flex h-16 w-16 items-center justify-center rounded-full bg-[#EEEAE0] text-[#314C3B]">
                        <MusicNoteIcon className="h-6 w-6" />
                      </div>
                    )}
                    <p className="w-full truncate text-xs font-bold text-[#20251F]">
                      {artist.name}
                    </p>
                    <p className="mt-0.5 text-xs capitalize text-[#73856A]">
                      {artist.genre}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};

export default Favorites;
