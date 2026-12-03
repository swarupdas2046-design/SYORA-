import { useState } from "react";
import { PlayIcon, ShuffleIcon, SparklesIcon } from "../../../components/Icons";
import TrackCard from "../../../components/TrackCard";
import WhyThisSongModal from "../../../components/WhyThisSongModal";
import { getApiErrorMessage } from "../../../services/apiClient";
import {
  getRecommendationsApi,
  logMoodEntryApi,
} from "../../../services/musicApi";
import useAuth from "../../auth/hooks/useAuth";
import UseSong from "../../home/hooks/UseSong";
import FaceExpression from "../components/FaceExpression";

const MOOD_OPTIONS = [
  { id: "happy", label: "Happy", emoji: "😊" },
  { id: "sad", label: "Sad", emoji: "😔" },
  { id: "calm", label: "Calm", emoji: "🌿" },
  { id: "neutral", label: "Neutral", emoji: "😌" },
  { id: "energetic", label: "Energetic", emoji: "⚡" },
  { id: "surprised", label: "Surprised", emoji: "✨" },
];

const SHIFT_TARGETS = [
  { id: "energetic", label: "More energetic" },
  { id: "relaxed", label: "More relaxed" },
  { id: "cheerful", label: "More cheerful" },
  { id: "focused", label: "More focused" },
];

const getIntensityLabel = (val) => {
  if (val <= 34) return "Relaxed";
  if (val <= 69) return "Balanced";
  return "Energetic";
};

/**
 * SYORA Face Detection, Vibe Check, MoodShift, and Vibe Intensity Studio (`/detect`).
 *
 * Product philosophy:
 * - Keeps `predictedExpression` (camera estimate) separate from `confirmedMood` (user's choice).
 * - Always clarifies that facial expressions are estimates, never clinical truths.
 * - Supports continuing manually without camera access.
 */
const Detect = () => {
  const { preferences } = useAuth();
  const { setActiveMood, setActiveMode, playTrack, setShuffle } = UseSong();

  const [predictedExpression, setPredictedExpression] = useState(null);
  const [confirmedMood, setConfirmedMood] = useState("calm");
  const [moodSource, setMoodSource] = useState("manual"); // camera | manual
  const [isEditingMood, setIsEditingMood] = useState(false);

  const [shiftMode, setShiftMode] = useState("match"); // match | change
  const [shiftTarget, setShiftTarget] = useState("energetic");
  const [vibeIntensity, setVibeIntensity] = useState(
    preferences?.energyLevel ?? 50
  );

  const [curatedResult, setCuratedResult] = useState(null);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [error, setError] = useState("");
  const [whyTrack, setWhyTrack] = useState(null);

  const handleCameraDetected = (expression) => {
    setPredictedExpression(expression);
    setConfirmedMood(expression);
    setMoodSource("camera");
    setIsEditingMood(false);
  };

  const handleSkipCamera = () => {
    setMoodSource("manual");
    setIsEditingMood(true);
  };

  const handleConfirmAndCurate = async (e) => {
    if (e) e.preventDefault();
    setLoadingRecs(true);
    setError("");

    const effectiveShiftDirection =
      shiftMode === "match" ? "match" : shiftTarget;

    try {
      // Persist confirmed mood entry separately from predicted expression
      await logMoodEntryApi({
        predictedExpression,
        confirmedMood,
        source: moodSource,
        shiftDirection: effectiveShiftDirection,
        vibeIntensity,
      }).catch(() => {});

      const data = await getRecommendationsApi({
        mood: confirmedMood,
        shiftDirection: effectiveShiftDirection,
        vibeIntensity,
        limit: 14,
      });

      setActiveMood(confirmedMood);
      setActiveMode("");
      setCuratedResult(data);
    } catch (err) {
      setError(
        getApiErrorMessage(err, "Could not curate recommendations right now.")
      );
    } finally {
      setLoadingRecs(false);
    }
  };

  const currentMoodMeta =
    MOOD_OPTIONS.find((m) => m.id === confirmedMood) || MOOD_OPTIONS[2];
  const predictedMeta = MOOD_OPTIONS.find((m) => m.id === predictedExpression);
  const intensityLabel = getIntensityLabel(vibeIntensity);

  const curatedTracks = curatedResult?.tracks || [];
  const totalMins = Math.max(
    1,
    Math.round(
      curatedTracks.reduce((sum, t) => sum + (t.duration || 0), 0) / 60
    )
  );

  return (
    <div className="space-y-8">
      {/* Privacy Banner */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#314C3B]/20 bg-[#DCE7D7]/60 px-4 py-3">
        <div>
          <p className="text-xs font-bold text-[#20251F]">
            Privacy-First Expression Analysis
          </p>
          <p className="text-xs text-[#20251F]/80">
            Your camera is used only for live expression estimation in your
            browser. Video frames are never saved or uploaded.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#314C3B] border border-[#E3DFD5]">
          <span className="h-2 w-2 rounded-full bg-[#314C3B]" />
          Local Processing
        </span>
      </section>

      {/* Main Split: Camera Viewfinder + Vibe Check & MoodShift */}
      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)] lg:items-start">
        <FaceExpression
          onDetected={handleCameraDetected}
          onSkipCamera={handleSkipCamera}
        />

        <div className="space-y-5">
          {/* Vibe Check Card */}
          <div className="rounded-2xl border border-[#E3DFD5] bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-[#73856A] uppercase">
                  Vibe Check
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#20251F]">
                  {predictedExpression
                    ? `${predictedMeta?.label || predictedExpression} expression detected.`
                    : "Choose or confirm your mood"}
                </h2>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#C18B54]/15 text-xl">
                {predictedExpression
                  ? predictedMeta?.emoji || "🎵"
                  : currentMoodMeta.emoji}
              </span>
            </div>

            <div className="mt-3 rounded-xl border border-[#E3DFD5] bg-[#F7F5EF] p-3.5 text-sm text-[#20251F]/85">
              Facial expressions are only visual estimates and may not reflect
              your actual emotional state.
            </div>

            <p className="mt-4 text-xs font-semibold text-[#20251F]">
              Does this match your current vibe?
            </p>

            <div className="mt-2.5 flex flex-wrap gap-2">
              {MOOD_OPTIONS.map((mood) => {
                const selected = confirmedMood === mood.id;
                return (
                  <button
                    key={mood.id}
                    type="button"
                    onClick={() => {
                      setConfirmedMood(mood.id);
                      if (mood.id !== predictedExpression) {
                        setMoodSource("manual");
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      selected
                        ? "bg-[#314C3B] text-white"
                        : "border border-[#E3DFD5] bg-[#F7F5EF] text-[#20251F] hover:bg-[#EEEAE0]"
                    }`}
                  >
                    <span>{mood.emoji}</span>
                    <span>{mood.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleConfirmAndCurate}
                disabled={loadingRecs}
                className="flex-1 rounded-xl bg-[#314C3B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#24392C] disabled:opacity-60 cursor-pointer"
              >
                {loadingRecs ? "Curating Session…" : "Confirm My Vibe"}
              </button>
              <button
                type="button"
                onClick={() => setIsEditingMood((v) => !v)}
                className="rounded-xl border border-[#E3DFD5] bg-white px-4 py-2.5 text-sm font-semibold text-[#20251F] hover:bg-[#EEEAE0] cursor-pointer"
              >
                {isEditingMood ? "Done" : "Change Mood"}
              </button>
            </div>
          </div>

          {/* MoodShift & Vibe Intensity Card */}
          <div className="rounded-2xl border border-[#E3DFD5] bg-white p-5">
            <p className="text-[11px] font-semibold tracking-wider text-[#73856A] uppercase">
              Curation Direction
            </p>
            <h3 className="mt-0.5 text-lg font-bold text-[#20251F]">MoodShift</h3>

            <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#F7F5EF] p-1">
              <button
                type="button"
                onClick={() => setShiftMode("match")}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                  shiftMode === "match"
                    ? "bg-[#314C3B] text-white shadow-2xs"
                    : "text-[#20251F]/80 hover:text-[#20251F]"
                }`}
              >
                Match My Mood
              </button>
              <button
                type="button"
                onClick={() => setShiftMode("change")}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                  shiftMode === "change"
                    ? "bg-[#314C3B] text-white shadow-2xs"
                    : "text-[#20251F]/80 hover:text-[#20251F]"
                }`}
              >
                Change My Mood
              </button>
            </div>

            <p className="mt-2.5 text-xs text-[#73856A]">
              {shiftMode === "match"
                ? "Play music that matches how I feel right now."
                : "Help me move towards the listening experience I want."}
            </p>

            {shiftMode === "change" && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                {SHIFT_TARGETS.map((target) => (
                  <button
                    key={target.id}
                    type="button"
                    onClick={() => setShiftTarget(target.id)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                      shiftTarget === target.id
                        ? "border-[#C18B54] bg-[#C18B54]/15 text-[#7a4b1e]"
                        : "border-[#E3DFD5] bg-[#F7F5EF] text-[#20251F]"
                    }`}
                  >
                    {target.label}
                  </button>
                ))}
              </div>
            )}

            {/* Vibe Intensity Slider */}
            <div className="mt-5 border-t border-[#E3DFD5] pt-4">
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="vibe-intensity-slider"
                  className="text-xs font-bold text-[#20251F]"
                >
                  Vibe Intensity
                </label>
                <span className="text-xs font-semibold text-[#314C3B]">
                  {intensityLabel} ({vibeIntensity}/100)
                </span>
              </div>
              <input
                id="vibe-intensity-slider"
                type="range"
                min="0"
                max="100"
                value={vibeIntensity}
                onChange={(e) => setVibeIntensity(Number(e.target.value))}
                style={{ "--range-progress": `${vibeIntensity}%` }}
                className="intensity-range h-2 w-full cursor-pointer appearance-none rounded-full"
              />
              <div className="mt-1.5 flex justify-between text-xs text-[#73856A]">
                <span>Relaxed</span>
                <span>Balanced</span>
                <span>Energetic</span>
              </div>
            </div>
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

      {/* Curated Session Results (Stitch Reference 3) */}
      {curatedResult && (
        <section className="space-y-6 border-t border-[#E3DFD5] pt-8">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#73856A] uppercase">
              01 / Curated Session · Transparent Scoring Match
            </p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight text-[#20251F]">
              Music picked for your vibe.
            </h2>

            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-full bg-[#C18B54]/15 px-3 py-1 text-xs font-semibold capitalize text-[#7a4b1e]">
                {currentMoodMeta.emoji} Confirmed Mood: {confirmedMood}
              </span>
              <span className="rounded-full bg-[#DCE7D7] px-3 py-1 text-xs font-semibold text-[#314C3B]">
                {curatedResult.moodShift?.label || "Match My Mood"}
              </span>
              <span className="rounded-full bg-[#EEEAE0] px-3 py-1 text-xs font-semibold text-[#20251F]">
                Vibe Intensity: {vibeIntensity}/100 ({intensityLabel})
              </span>
            </div>
          </div>

          {/* Playlist Hero Card */}
          <div className="grid gap-5 rounded-3xl border border-[#E3DFD5] bg-white p-5 sm:grid-cols-[160px_minmax(0,1fr)_170px] sm:items-center">
            <div className="aspect-square overflow-hidden rounded-2xl bg-[#EEEAE0]">
              {curatedTracks[0]?.artworkUrl ? (
                <img
                  src={curatedTracks[0].artworkUrl}
                  alt="Curated session artwork"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[#314C3B]">
                  <SparklesIcon className="h-10 w-10" />
                </div>
              )}
            </div>

            <div>
              <p className="text-[11px] font-bold tracking-wider text-[#73856A] uppercase">
                Recommended Playlist
              </p>
              <h3 className="mt-1 text-2xl font-bold text-[#20251F] capitalize">
                {confirmedMood} · {curatedResult.moodShift?.label}
              </h3>
              <p className="mt-1.5 text-sm text-[#73856A]">
                {curatedResult.moodShift?.note}
              </p>
              <p className="mt-2 text-xs font-medium text-[#73856A]">
                {curatedTracks.length} tracks · {totalMins} min
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={!curatedTracks.length}
                  onClick={() => {
                    setShuffle(false);
                    playTrack(
                      curatedTracks[0],
                      curatedTracks,
                      `${confirmedMood} Session`
                    );
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#314C3B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#24392C] disabled:opacity-50 cursor-pointer"
                >
                  <PlayIcon className="h-4 w-4" />
                  Play All
                </button>
                <button
                  type="button"
                  disabled={!curatedTracks.length}
                  onClick={() => {
                    setShuffle(true);
                    const randIdx = Math.floor(
                      Math.random() * curatedTracks.length
                    );
                    playTrack(
                      curatedTracks[randIdx],
                      curatedTracks,
                      `${confirmedMood} Session`
                    );
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E3DFD5] bg-[#F7F5EF] px-4 py-2 text-sm font-semibold text-[#20251F] hover:bg-[#EEEAE0] disabled:opacity-50 cursor-pointer"
                >
                  <ShuffleIcon className="h-4 w-4" />
                  Shuffle
                </button>
              </div>
            </div>

            {/* Energy Heuristic Indicator */}
            <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E3DFD5] bg-[#F7F5EF] p-4 text-center">
              <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full border-4 border-[#314C3B] bg-white">
                <span className="text-xl font-bold text-[#20251F]">
                  {vibeIntensity}
                </span>
                <span className="text-[10px] text-[#73856A]">/ 100</span>
              </div>
              <p className="mt-2 text-xs font-bold text-[#20251F]">
                {intensityLabel} Energy
              </p>
              <p className="text-[11px] text-[#73856A]">
                Speed Heuristic: {curatedResult.vibeIntensity?.primarySpeed}
              </p>
            </div>
          </div>

          {/* Curated Tracklist */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#20251F]">Curated Queue</h3>
              <span className="text-xs text-[#73856A]">
                Click &ldquo;Why this song?&rdquo; on any track for match details
              </span>
            </div>

            {curatedTracks.length === 0 ? (
              <div className="rounded-2xl border border-[#E3DFD5] bg-white p-6 text-sm text-[#73856A]">
                No matching Jamendo tracks were found for this exact combination. Try adjusting your Vibe Intensity or preferred genres.
              </div>
            ) : (
              <div className="space-y-2.5">
                {curatedTracks.map((track) => (
                  <TrackCard
                    key={track.providerTrackId}
                    track={track}
                    queue={curatedTracks}
                    queueTitle={`${confirmedMood} Curated Session`}
                    variant="row"
                    onWhyThisSong={setWhyTrack}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      <WhyThisSongModal track={whyTrack} onClose={() => setWhyTrack(null)} />
    </div>
  );
};

export default Detect;
