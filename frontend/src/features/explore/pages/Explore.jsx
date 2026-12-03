import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import {
  MusicNoteIcon,
  PlayIcon,
  SearchIcon,
  SparklesIcon,
} from "../../../components/Icons";
import TrackCard from "../../../components/TrackCard";
import WhyThisSongModal from "../../../components/WhyThisSongModal";
import { getApiErrorMessage } from "../../../services/apiClient";
import {
  getGenresApi,
  getPlaylistsApi,
  getRecommendationsApi,
  getSurpriseTrackApi,
  getTrendingMusicApi,
  searchMusicApi,
} from "../../../services/musicApi";
import UseSong from "../../home/hooks/UseSong";

const MOOD_CHIPS = [
  { id: "", label: "All Moods" },
  { id: "calm", label: "Calm" },
  { id: "happy", label: "Happy" },
  { id: "sad", label: "Sad" },
  { id: "neutral", label: "Neutral" },
  { id: "energetic", label: "Energetic" },
  { id: "surprised", label: "Surprised" },
];

const LANGUAGE_OPTIONS = [
  { value: "", label: "Language: All" },
  { value: "en", label: "English (EN)" },
  { value: "es", label: "Spanish (ES)" },
  { value: "fr", label: "French (FR)" },
  { value: "de", label: "German (DE)" },
  { value: "hi", label: "Hindi (HI)" },
];

const ENERGY_OPTIONS = [
  { value: "", label: "Energy: Any" },
  { value: "verylow", label: "Very Low" },
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "veryhigh", label: "Very High" },
];

/**
 * Full Jamendo Music Discovery Page (`/explore`).
 * Supports search, genre/language/mood/energy filtering, pagination,
 * Surprise Me discovery, trending tracks, new discoveries, playlists, and artists.
 */
const Explore = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { activeMood, playTrack } = UseSong();

  const urlQ = searchParams.get("q") || "";
  const urlGenre = searchParams.get("genre") || "";
  const [prevSearchKey, setPrevSearchKey] = useState(searchParams.toString());

  const [query, setQuery] = useState(urlQ);
  const [genre, setGenre] = useState(urlGenre);
  const [language, setLanguage] = useState("");
  const [moodFilter, setMoodFilter] = useState("");
  const [speed, setSpeed] = useState("");
  const [artistFilter, setArtistFilter] = useState("");

  // Sync top-bar URL search changes into local inputs during render without useEffect
  if (searchParams.toString() !== prevSearchKey) {
    setPrevSearchKey(searchParams.toString());
    setQuery(urlQ);
    setGenre(urlGenre);
  }

  const [genresList, setGenresList] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const [searching, setSearching] = useState(false);

  const [recommended, setRecommended] = useState([]);
  const [trending, setTrending] = useState([]);
  const [newReleases, setNewReleases] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [surpriseTrack, setSurpriseTrack] = useState(null);
  const [surpriseLoading, setSurpriseLoading] = useState(false);

  const [catalogLoading, setCatalogLoading] = useState(true);
  const [error, setError] = useState("");
  const [whyTrack, setWhyTrack] = useState(null);

  const hasActiveFilter = Boolean(
    query.trim() || genre || language || moodFilter || speed || artistFilter
  );

  // Load initial discovery sections
  useEffect(() => {
    let active = true;

    const loadInitialExplore = async () => {
      setCatalogLoading(true);
      setError("");
      try {
        const [genreData, recData, trendData, releaseData, playlistData] =
          await Promise.all([
            getGenresApi(),
            getRecommendationsApi({ mood: activeMood || "calm", limit: 8 }),
            getTrendingMusicApi({ limit: 8 }),
            getTrendingMusicApi({ sort: "releasedate", limit: 6 }),
            getPlaylistsApi(),
          ]);

        if (!active) return;
        setGenresList(genreData?.genres || []);
        setRecommended(recData?.tracks || []);
        setTrending(trendData?.tracks || []);
        setNewReleases(releaseData?.tracks || []);
        setPlaylists(playlistData?.playlists || []);
      } catch (err) {
        if (!active) return;
        setError(getApiErrorMessage(err, "Unable to load Jamendo discovery catalogue."));
      } finally {
        if (active) setCatalogLoading(false);
      }
    };

    loadInitialExplore();
    return () => {
      active = false;
    };
  }, [activeMood]);

  const runSearch = useCallback(
    async (nextOffset = 0, append = false) => {
      if (!hasActiveFilter) {
        setSearchResults([]);
        setHasMore(false);
        return;
      }

      setSearching(true);
      setError("");
      try {
        const data = await searchMusicApi({
          q: query.trim(),
          genre,
          lang: language,
          mood: moodFilter,
          speed,
          artist: artistFilter,
          limit: 12,
          offset: nextOffset,
        });

        setSearchResults((prev) =>
          append ? [...prev, ...(data?.tracks || [])] : data?.tracks || []
        );
        setHasMore(Boolean(data?.hasMore));
        setOffset(nextOffset);
      } catch (err) {
        setError(getApiErrorMessage(err, "Search failed. Please try again."));
      } finally {
        setSearching(false);
      }
    },
    [artistFilter, genre, hasActiveFilter, language, moodFilter, query, speed]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      runSearch(0, false);
    }, 250);
    return () => clearTimeout(timer);
  }, [runSearch]);

  const handleSurpriseMe = async () => {
    setSurpriseLoading(true);
    setError("");
    try {
      const data = await getSurpriseTrackApi();
      if (data?.track) {
        setSurpriseTrack(data.track);
        playTrack(data.track, [data.track, ...recommended], "Surprise Me Discovery");
      }
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not pick a surprise track right now."));
    } finally {
      setSurpriseLoading(false);
    }
  };

  const clearFilters = () => {
    setQuery("");
    setGenre("");
    setLanguage("");
    setMoodFilter("");
    setSpeed("");
    setArtistFilter("");
    setSearchParams({});
  };

  // Derive unique real Jamendo artists from loaded tracks
  const artistPool = [];
  const seenArtists = new Set();
  for (const track of [...recommended, ...trending, ...newReleases]) {
    if (track.artist && !seenArtists.has(track.artist)) {
      seenArtists.add(track.artist);
      artistPool.push({
        name: track.artist,
        artworkUrl: track.artworkUrl,
        genre: track.genreTags?.[0] || "Independent",
      });
    }
  }

  return (
    <div className="space-y-8">
      {/* Page Header + Surprise Me */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#73856A] uppercase">
            01 / Discovery Catalog
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#20251F]">
            Explore Music
          </h1>
        </div>

        <button
          type="button"
          onClick={handleSurpriseMe}
          disabled={surpriseLoading}
          className="inline-flex items-center gap-2 rounded-xl bg-[#C18B54] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#ad7943] disabled:opacity-60 cursor-pointer"
        >
          <SparklesIcon className="h-4 w-4" />
          <span>{surpriseLoading ? "Finding…" : "Surprise Me"}</span>
          <span className="rounded-md bg-white/20 px-2 py-0.5 text-[11px]">
            Unexpected
          </span>
        </button>
      </section>

      {/* Search & Multi-Facet Filter Bar */}
      <section className="space-y-3 rounded-2xl border border-[#E3DFD5] bg-white p-4">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,0.6fr))]">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#73856A]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search songs, albums, and artists..."
              aria-label="Search Jamendo catalog"
              className="w-full rounded-xl border border-[#E3DFD5] bg-[#F7F5EF] py-2.5 pr-4 pl-10 text-sm text-[#20251F] placeholder-[#73856A] outline-none focus:border-[#314C3B] focus:bg-white"
            />
          </div>

          <select
            aria-label="Filter by genre"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="rounded-xl border border-[#E3DFD5] bg-[#F7F5EF] px-3 py-2.5 text-sm text-[#20251F] outline-none focus:border-[#314C3B]"
          >
            <option value="">Genre: All</option>
            {genresList.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="rounded-xl border border-[#E3DFD5] bg-[#F7F5EF] px-3 py-2.5 text-sm text-[#20251F] outline-none focus:border-[#314C3B]"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by energy speed"
            value={speed}
            onChange={(e) => setSpeed(e.target.value)}
            className="rounded-xl border border-[#E3DFD5] bg-[#F7F5EF] px-3 py-2.5 text-sm text-[#20251F] outline-none focus:border-[#314C3B]"
          >
            {ENERGY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold tracking-wider text-[#73856A] uppercase">
              Mood:
            </span>
            {MOOD_CHIPS.map((chip) => (
              <button
                key={chip.id || "all"}
                type="button"
                onClick={() => setMoodFilter(chip.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                  moodFilter === chip.id
                    ? "bg-[#314C3B] text-white"
                    : "bg-[#F7F5EF] text-[#20251F]/80 hover:bg-[#EEEAE0]"
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-[#314C3B] hover:underline cursor-pointer"
            >
              Clear all filters{artistFilter ? ` (${artistFilter})` : ""}
            </button>
          )}
        </div>
      </section>

      {/* Surprise Me Highlight Banner */}
      {surpriseTrack && (
        <section className="rounded-2xl border border-[#C18B54]/40 bg-[#EEEAE0]/70 p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9c642d]">
              <SparklesIcon className="h-4 w-4" />
              Surprise Discovery Selected For You
            </span>
            <button
              type="button"
              onClick={() => setSurpriseTrack(null)}
              className="text-xs text-[#73856A] hover:text-[#20251F] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
          <TrackCard
            track={surpriseTrack}
            queue={[surpriseTrack, ...recommended]}
            queueTitle="Surprise Discovery"
            variant="row"
            onWhyThisSong={setWhyTrack}
          />
        </section>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-[#C18B54]/40 bg-[#C18B54]/10 p-4 text-sm text-[#7a4b1e]"
        >
          {error}
        </div>
      )}

      {/* Active Search / Filter Results */}
      {hasActiveFilter && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#20251F]">
              Matching Jamendo Tracks
            </h2>
            <span className="text-xs text-[#73856A]">
              {searching ? "Searching…" : `${searchResults.length} results`}
            </span>
          </div>

          {searching && searchResults.length === 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-60 animate-pulse rounded-2xl border border-[#E3DFD5] bg-[#EEEAE0]/60"
                />
              ))}
            </div>
          ) : searchResults.length === 0 ? (
            <div className="rounded-2xl border border-[#E3DFD5] bg-white p-8 text-center">
              <p className="text-sm font-semibold text-[#20251F]">
                No Jamendo tracks matched those filters
              </p>
              <p className="mt-1 text-xs text-[#73856A]">
                Try clearing a language or speed constraint for broader results.
              </p>
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {searchResults.map((track) => (
                  <TrackCard
                    key={track.providerTrackId}
                    track={track}
                    queue={searchResults}
                    queueTitle="Explore Search Results"
                    onWhyThisSong={setWhyTrack}
                  />
                ))}
              </div>
              {hasMore && (
                <div className="mt-5 text-center">
                  <button
                    type="button"
                    disabled={searching}
                    onClick={() => runSearch(offset + 12, true)}
                    className="rounded-xl border border-[#E3DFD5] bg-white px-5 py-2.5 text-sm font-semibold text-[#20251F] hover:border-[#314C3B] cursor-pointer"
                  >
                    {searching ? "Loading…" : "Load more tracks"}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* 02 / Made for Your Vibe */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#73856A] uppercase">
              02 / Made for Your Vibe
            </p>
            <h2 className="text-lg font-bold text-[#20251F]">
              Curated for your {activeMood} mood
            </h2>
          </div>
        </div>

        {catalogLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-2xl border border-[#E3DFD5] bg-[#EEEAE0]/60"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recommended.slice(0, 4).map((track) => (
              <TrackCard
                key={track.providerTrackId}
                track={track}
                queue={recommended}
                queueTitle="Made for Your Vibe"
                onWhyThisSong={setWhyTrack}
              />
            ))}
          </div>
        )}
      </section>

      {/* 03 / Trending Now */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#73856A] uppercase">
              03 / Trending Now
            </p>
            <h2 className="text-lg font-bold text-[#20251F]">Popular on Jamendo</h2>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {trending.slice(0, 4).map((track) => (
            <TrackCard
              key={track.providerTrackId}
              track={track}
              queue={trending}
              queueTitle="Trending Now"
              onWhyThisSong={setWhyTrack}
            />
          ))}
        </div>
      </section>

      {/* 04 / New Discoveries & Featured Playlist Spotlight */}
      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.6fr)]">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-[#73856A] uppercase">
            04 / New Discoveries
          </p>
          <h2 className="mb-3 text-lg font-bold text-[#20251F]">Fresh Releases</h2>
          <div className="space-y-2.5">
            {newReleases.slice(0, 4).map((track) => (
              <TrackCard
                key={track.providerTrackId}
                track={track}
                queue={newReleases}
                queueTitle="New Discoveries"
                variant="row"
                onWhyThisSong={setWhyTrack}
              />
            ))}
          </div>
        </div>

        {playlists[0] && (
          <div className="flex flex-col justify-between rounded-2xl border border-[#314C3B]/20 bg-[#DCE7D7] p-5">
            <div>
              <span className="text-[11px] font-bold tracking-wider text-[#314C3B] uppercase">
                Playlist Spotlight
              </span>
              {playlists[0].artworkUrl && (
                <img
                  src={playlists[0].artworkUrl}
                  alt={playlists[0].title}
                  className="my-3 h-36 w-full rounded-xl object-cover"
                />
              )}
              <h3 className="text-lg font-bold text-[#20251F]">
                {playlists[0].title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#20251F]/80">
                {playlists[0].subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                playTrack(
                  playlists[0].tracks[0],
                  playlists[0].tracks,
                  playlists[0].title
                )
              }
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#314C3B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#24392C] cursor-pointer"
            >
              <PlayIcon className="h-4 w-4" />
              Listen to Collection
            </button>
          </div>
        )}
      </section>

      {/* 05 / Popular Artists */}
      {artistPool.length > 0 && (
        <section>
          <p className="text-[11px] font-semibold tracking-wider text-[#73856A] uppercase">
            05 / Artist Discovery
          </p>
          <h2 className="mb-4 text-lg font-bold text-[#20251F]">Featured Artists</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {artistPool.slice(0, 5).map((art) => (
              <button
                key={art.name}
                type="button"
                onClick={() => setArtistFilter(art.name)}
                className="flex flex-col items-center rounded-2xl border border-[#E3DFD5] bg-white p-4 text-center transition hover:border-[#314C3B] cursor-pointer"
              >
                {art.artworkUrl ? (
                  <img
                    src={art.artworkUrl}
                    alt={art.name}
                    className="mb-3 h-20 w-20 rounded-full object-cover border border-[#E3DFD5]"
                  />
                ) : (
                  <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-[#EEEAE0] text-[#314C3B]">
                    <MusicNoteIcon className="h-7 w-7" />
                  </div>
                )}
                <p className="w-full truncate text-sm font-bold text-[#20251F]">
                  {art.name}
                </p>
                <p className="mt-0.5 text-xs capitalize text-[#73856A]">
                  {art.genre}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}

      <WhyThisSongModal track={whyTrack} onClose={() => setWhyTrack(null)} />
    </div>
  );
};

export default Explore;
