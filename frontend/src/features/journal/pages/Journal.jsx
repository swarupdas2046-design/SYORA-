import { useEffect, useState } from "react";
import { Link } from "react-router";
import AttributionBadge from "../../../components/AttributionBadge";
import { MusicNoteIcon } from "../../../components/Icons";
import { formatDuration } from "../../../utils/formatters";
import { getApiErrorMessage } from "../../../services/apiClient";
import { getVibeJournalApi } from "../../../services/musicApi";
import UseSong from "../../home/hooks/UseSong";

const TIMEFRAMES = [
  { id: "week", label: "This Week" },
  { id: "month", label: "This Month" },
  { id: "all", label: "All Time" },
];

const formatListeningTime = (seconds) => {
  const totalMins = Math.floor((Number(seconds) || 0) / 60);
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hours === 0) return `${mins}m`;
  return `${hours}h ${mins}m`;
};

const getBarColor = (mood) => {
  if (mood === "happy" || mood === "energetic" || mood === "surprised") {
    return "bg-[#C18B54]";
  }
  if (mood === "calm") return "bg-[#314C3B]";
  return "bg-[#73856A]";
};

/**
 * Vibe Journal & Integrated Session Recap (`/journal`).
 * Displays exclusively real, persisted listening sessions, mood confirmations,
 * weekly cadence, genre trends, and session recaps without making medical or
 * psychological claims.
 */
const Journal = () => {
  const { endCurrentSession, latestRecap, setLatestRecap } = UseSong();

  const [timeframe, setTimeframe] = useState("week");
  const [journal, setJournal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [endingSession, setEndingSession] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      setError("");
      try {
        const data = await getVibeJournalApi(timeframe);
        if (!active) return;
        setJournal(data);
        if (data?.latestRecap && !latestRecap) {
          setLatestRecap(data.latestRecap);
        }
      } catch (err) {
        if (!active) return;
        setError(getApiErrorMessage(err, "Unable to load Vibe Journal data."));
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [latestRecap, setLatestRecap, timeframe]);

  const handleTimeframeChange = (nextTf) => {
    setLoading(true);
    setTimeframe(nextTf);
  };

  const handleEndSession = async () => {
    setEndingSession(true);
    const recap = await endCurrentSession();
    if (recap) {
      try {
        const data = await getVibeJournalApi(timeframe);
        setJournal(data);
      } catch {
        // Keep current journal view
      }
    }
    setEndingSession(false);
  };

  const summary = journal?.summary || {
    totalListeningSeconds: 0,
    totalTracksPlayed: 0,
    favoriteGenre: null,
    listeningSessionsCount: 0,
    likedTracksCount: 0,
  };

  const cadence = journal?.weeklyCadence || [];
  const maxDayCount = Math.max(1, ...cadence.map((d) => d.count));
  const activeRecap = latestRecap || journal?.latestRecap;

  return (
    <div className="space-y-8">
      {/* Header & Timeframe Selector */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#73856A] uppercase">
            01 / Vibe Journal
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#20251F]">
            Listening History &amp; Insights
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-[#73856A]">
            A personal log of your user-confirmed moods, listening sessions, and
            genre habits over time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-[#E3DFD5] bg-white p-1">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf.id}
                type="button"
                onClick={() => handleTimeframeChange(tf.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  timeframe === tf.id
                    ? "bg-[#314C3B] text-white"
                    : "text-[#73856A] hover:text-[#20251F]"
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleEndSession}
            disabled={endingSession}
            className="rounded-xl bg-[#C18B54] px-4 py-2 text-xs font-semibold text-white hover:bg-[#ad7943] disabled:opacity-60 cursor-pointer"
          >
            {endingSession ? "Saving Recap…" : "Finish Session & Recap"}
          </button>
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

      {/* 4 Persisted KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E3DFD5] bg-white p-5">
          <p className="text-xs font-medium text-[#73856A]">Total Listening Time</p>
          <p className="mt-2 text-3xl font-bold text-[#20251F]">
            {loading ? "—" : formatListeningTime(summary.totalListeningSeconds)}
          </p>
          <p className="mt-1 text-xs text-[#73856A]">Recorded playback time</p>
        </div>

        <div className="rounded-2xl border border-[#E3DFD5] bg-white p-5">
          <p className="text-xs font-medium text-[#73856A]">Tracks Played</p>
          <p className="mt-2 text-3xl font-bold text-[#20251F]">
            {loading ? "—" : summary.totalTracksPlayed}
          </p>
          <p className="mt-1 text-xs text-[#73856A]">
            {summary.likedTracksCount} liked tracks
          </p>
        </div>

        <div className="rounded-2xl border border-[#E3DFD5] bg-white p-5">
          <p className="text-xs font-medium text-[#73856A]">Favourite Genre</p>
          <p className="mt-2 text-2xl font-bold capitalize text-[#20251F]">
            {loading ? "—" : summary.favoriteGenre || "None yet"}
          </p>
          <p className="mt-1 text-xs text-[#73856A]">Based on played Jamendo tags</p>
        </div>

        <div className="rounded-2xl border border-[#E3DFD5] bg-white p-5">
          <p className="text-xs font-medium text-[#73856A]">Listening Sessions</p>
          <p className="mt-2 text-3xl font-bold text-[#20251F]">
            {loading ? "—" : summary.listeningSessionsCount}
          </p>
          <p className="mt-1 text-xs text-[#73856A]">Tracked sessions</p>
        </div>
      </section>

      {/* Integrated Session Recap Card */}
      {activeRecap && (
        <section className="rounded-3xl border border-[#314C3B]/20 bg-[#DCE7D7]/55 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold tracking-wider text-[#314C3B] uppercase">
                Session Recap
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#20251F]">
                Recent Listening Session Summary
              </h2>
              <p className="mt-1 text-sm text-[#20251F]/80">
                Listening duration:{" "}
                <strong>{formatListeningTime(activeRecap.durationSeconds)}</strong>{" "}
                · Tracks played:{" "}
                <strong>{activeRecap.tracksPlayedCount}</strong> · Songs liked:{" "}
                <strong>{activeRecap.songsLikedCount}</strong> · Selected mood:{" "}
                <strong className="capitalize">
                  {activeRecap.selectedMood || "calm"}
                </strong>
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                to="/explore"
                className="rounded-xl bg-[#314C3B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#24392C]"
              >
                Explore More Music
              </Link>
              <Link
                to="/home"
                className="rounded-xl border border-[#E3DFD5] bg-white px-4 py-2 text-xs font-semibold text-[#20251F] hover:bg-[#EEEAE0]"
              >
                Back to Home
              </Link>
            </div>
          </div>

          {activeRecap.recentlyPlayedTracks?.length > 0 && (
            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {activeRecap.recentlyPlayedTracks.slice(0, 3).map((t, idx) => (
                <div
                  key={`${t.providerTrackId}-${idx}`}
                  className="flex items-center gap-3 rounded-xl border border-[#E3DFD5] bg-white p-2.5"
                >
                  {t.artworkUrl ? (
                    <img
                      src={t.artworkUrl}
                      alt=""
                      className="h-10 w-10 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEEAE0] text-[#314C3B]">
                      <MusicNoteIcon className="h-4 w-4" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#20251F]">
                      {t.title}
                    </p>
                    <p className="truncate text-[11px] text-[#73856A]">{t.artist}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Weekly Mood Cadence Chart + Summary Card */}
      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.75fr)]">
        <div className="rounded-2xl border border-[#E3DFD5] bg-white p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-[#73856A] uppercase">
                02 / Weekly Mood Cadence
              </p>
              <h2 className="text-lg font-bold text-[#20251F]">
                Confirmed Mood Entries (Mon – Sun)
              </h2>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-[#73856A]">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#314C3B]" /> Calm
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#73856A]" /> Reflective
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#C18B54]" /> Bright
              </span>
            </div>
          </div>

          <div className="grid h-44 grid-cols-7 items-end gap-3 border-b border-[#E3DFD5] pb-3">
            {cadence.map((day) => {
              const heightPct =
                day.count > 0 ? Math.max(18, Math.round((day.count / maxDayCount) * 100)) : 8;
              return (
                <div
                  key={day.day}
                  className="flex h-full flex-col items-center justify-end gap-2"
                >
                  <span className="text-[11px] font-semibold text-[#73856A]">
                    {day.count > 0 ? day.count : ""}
                  </span>
                  <div
                    className={`w-full max-w-[36px] rounded-t-xl transition-all ${
                      day.count > 0 ? getBarColor(day.dominantMood) : "bg-[#EEEAE0]"
                    }`}
                    style={{ height: `${heightPct}%` }}
                    title={`${day.day}: ${day.count} mood entries`}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-2 grid grid-cols-7 text-center text-xs font-medium text-[#73856A]">
            {cadence.map((d) => (
              <span key={d.day}>{d.day}</span>
            ))}
          </div>
        </div>

        {/* Non-clinical Editorial Summary Card */}
        <div className="flex flex-col justify-between rounded-2xl bg-[#1E3528] p-6 text-white">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-white/70 uppercase">
              Listening Observation
            </p>
            <h3 className="mt-2 text-xl font-bold">
              {summary.totalTracksPlayed > 0
                ? `Your recent sessions centre around ${summary.favoriteGenre || "diverse independent"} tracks.`
                : "Your listening story starts with your first track."}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/85">
              Vibe Journal summarizes only the moods you explicitly confirm and
              the Jamendo tracks you choose to play. SYORA does not infer
              psychological or medical conclusions.
            </p>
          </div>
          <Link
            to="/detect"
            className="mt-5 inline-flex w-fit rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#1E3528] hover:bg-[#EEEAE0]"
          >
            Log a New Vibe Check →
          </Link>
        </div>
      </section>

      {/* Timeline + Genre Trends & Most Played */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Timeline */}
        <div className="rounded-2xl border border-[#E3DFD5] bg-white p-5">
          <p className="text-[11px] font-semibold tracking-wider text-[#73856A] uppercase">
            03 / Mood Timeline
          </p>
          <h2 className="mb-4 text-lg font-bold text-[#20251F]">
            Confirmed Mood History
          </h2>

          {!journal?.moodHistory?.length ? (
            <p className="rounded-xl border border-dashed border-[#E3DFD5] bg-[#F7F5EF] p-5 text-center text-sm text-[#73856A]">
              No mood entries recorded for this timeframe yet. Visit Face Detection to confirm your vibe.
            </p>
          ) : (
            <div className="space-y-2.5">
              {journal.moodHistory.slice(0, 8).map((entry) => (
                <div
                  key={entry._id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#E3DFD5]/80 bg-[#F7F5EF]/70 px-3.5 py-2.5"
                >
                  <div>
                    <p className="text-sm font-semibold capitalize text-[#20251F]">
                      {entry.confirmedMood}
                      {entry.shiftDirection && entry.shiftDirection !== "match"
                        ? ` → ${entry.shiftDirection}`
                        : ""}
                    </p>
                    <p className="text-xs text-[#73856A]">
                      {entry.source === "camera"
                        ? `Camera estimate: ${entry.predictedExpression || "n/a"} · User confirmed`
                        : "Selected manually"}
                    </p>
                  </div>
                  <span className="text-xs text-[#73856A]">
                    {new Date(entry.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Genre Trends & Recently Played */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#E3DFD5] bg-white p-5">
            <p className="text-[11px] font-semibold tracking-wider text-[#73856A] uppercase">
              04 / Listening Trends
            </p>
            <h2 className="mb-4 text-lg font-bold text-[#20251F]">
              Genre Distribution
            </h2>

            {!journal?.genreTrends?.length ? (
              <p className="text-xs text-[#73856A]">
                Play tracks to see genre trends computed from Jamendo track tags.
              </p>
            ) : (
              <div className="space-y-3">
                {journal.genreTrends.map((item) => (
                  <div key={item.genre}>
                    <div className="mb-1 flex justify-between text-xs font-medium">
                      <span className="capitalize text-[#20251F]">{item.genre}</span>
                      <span className="text-[#73856A]">{item.percentage}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#EEEAE0]">
                      <div
                        className="h-full rounded-full bg-[#314C3B]"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#E3DFD5] bg-white p-5">
            <h2 className="mb-3 text-lg font-bold text-[#20251F]">
              Recently Played Tracks
            </h2>
            {!journal?.recentlyPlayed?.length ? (
              <p className="text-xs text-[#73856A]">No tracks played yet.</p>
            ) : (
              <div className="space-y-2.5">
                {journal.recentlyPlayed.slice(0, 5).map((item, idx) => (
                  <div
                    key={`${item.providerTrackId}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E3DFD5]/70 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#20251F]">
                        {item.title}
                      </p>
                      <p className="truncate text-xs text-[#73856A]">{item.artist}</p>
                      <AttributionBadge track={item} compact />
                    </div>
                    <span className="text-xs tabular-nums text-[#73856A]">
                      {formatDuration(item.durationSeconds)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Journal;
