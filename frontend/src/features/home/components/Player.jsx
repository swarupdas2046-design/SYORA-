import { useEffect, useRef, useState } from "react";
import UseSong from "../hooks/UseSong";

const formatTime = (time) => {
  if (!Number.isFinite(time)) return "0:00";

  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
};

const Icon = ({ children, className = "h-5 w-5" }) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.8"
    viewBox="0 0 24 24"
  >
    {children}
  </svg>
);

const Player = () => {
  const audioRef = useRef(null);
  const { song, loading } = UseSong();
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [playbackError, setPlaybackError] = useState("");

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.muted = isMuted;
    }
  }, [isMuted, volume]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio || !song?.url) return;

    if (audio.paused) {
      setPlaybackError("");
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
        setPlaybackError("This track could not be played. Try again.");
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const seekBy = (seconds) => {
    const audio = audioRef.current;
    if (!audio) return;

    const nextTime = Math.max(0, Math.min(audio.currentTime + seconds, duration));
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handleSeek = (event) => {
    const nextTime = Number(event.target.value);
    if (!audioRef.current) return;

    audioRef.current.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handleVolumeChange = (event) => {
    const nextVolume = Number(event.target.value);
    setVolume(nextVolume);
    setIsMuted(nextVolume === 0);
  };

  const trackTitle = song?.title || "Your next favorite";
  const progress = duration ? (currentTime / duration) * 100 : 0;

  return (
    <section
      aria-label="Music player"
      className="w-full max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-[#151515] text-white shadow-2xl shadow-black/30"
    >
      <audio
        key={song?.url}
        ref={audioRef}
        src={song?.url}
        onLoadStart={() => {
          setIsPlaying(false);
          setCurrentTime(0);
          setDuration(0);
          setPlaybackError("");
        }}
        onDurationChange={(event) => setDuration(event.currentTarget.duration || 0)}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onEnded={() => setIsPlaying(false)}
        onError={() => {
          setIsPlaying(false);
          setPlaybackError("We couldn’t load this track. Please try another song.");
        }}
      />

      <div className="grid gap-7 p-5 sm:p-8 md:grid-cols-[minmax(0,1fr)_minmax(260px,0.9fr)] md:items-center md:gap-10">
        <div className="relative mx-auto aspect-square w-full max-w-[320px] overflow-hidden rounded-2xl bg-gradient-to-br from-violet-500/30 via-fuchsia-500/10 to-[#222] shadow-xl shadow-black/40">
          {song?.posterUrl ? (
            <img
              alt={`${trackTitle} cover`}
              className="h-full w-full object-cover"
              src={song.posterUrl}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-violet-200">
              <Icon className="h-16 w-16">
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </Icon>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-12">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3 py-1 text-xs font-medium capitalize text-white/85 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-300" />
              {song?.mood || "Made for this moment"}
            </span>
          </div>
        </div>

        <div className="min-w-0">
          <div className="mb-7">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-violet-300">
              Now playing
            </p>
            <h1 className="truncate text-2xl font-semibold tracking-tight sm:text-3xl">
              {trackTitle}
            </h1>
            <p className="mt-2 text-sm text-white/55">
              {loading ? "Finding a track for you…" : "A soundtrack for your mood"}
            </p>
          </div>

          <div className="mb-5">
            <label className="sr-only" htmlFor="song-progress">
              Seek through track
            </label>
            <input
              className="player-range h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15"
              id="song-progress"
              max={duration || 0}
              min="0"
              onChange={handleSeek}
              style={{ "--range-progress": `${progress}%` }}
              type="range"
              value={Math.min(currentTime, duration || 0)}
            />
            <div className="mt-2 flex justify-between text-xs tabular-nums text-white/45">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <div className="mb-7 flex items-center justify-center gap-5">
            <button
              aria-label="Back 5 seconds"
              className="rounded-full p-2 text-white/65 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-300"
              onClick={() => seekBy(-5)}
              type="button"
            >
              <Icon className="h-6 w-6">
                <path d="M3 12a9 9 0 1 0 2.64-6.36L3 8" />
                <path d="M3 3v5h5" />
                <path d="M12 8v8" />
                <path d="M15 8h-3v3h1.5a1.5 1.5 0 1 1-1.5 1.5" />
              </Icon>
            </button>
            <button
              aria-label={isPlaying ? "Pause" : "Play"}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-violet-300 text-[#17131d] shadow-lg shadow-violet-500/20 transition hover:scale-105 hover:bg-violet-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-200"
              onClick={togglePlayback}
              type="button"
            >
              {isPlaying ? (
                <Icon className="h-6 w-6">
                  <path d="M9 5v14" />
                  <path d="M15 5v14" />
                </Icon>
              ) : (
                <Icon className="ml-0.5 h-6 w-6">
                  <path d="m8 5 12 7-12 7V5Z" />
                </Icon>
              )}
            </button>
            <button
              aria-label="Forward 5 seconds"
              className="rounded-full p-2 text-white/65 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-300"
              onClick={() => seekBy(5)}
              type="button"
            >
              <Icon className="h-6 w-6">
                <path d="M21 12a9 9 0 1 1-2.64-6.36L21 8" />
                <path d="M21 3v5h-5" />
                <path d="M12 8v8" />
                <path d="M9 8h3v3h-1.5a1.5 1.5 0 1 0 1.5 1.5" />
              </Icon>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
            <label className="flex items-center gap-2 text-sm text-white/60">
              <span className="sr-only">Playback speed</span>
              <select
                aria-label="Playback speed"
                className="rounded-lg border border-white/10 bg-[#202020] px-2.5 py-1.5 text-sm text-white outline-none transition focus:border-violet-300"
                onChange={(event) => setPlaybackRate(Number(event.target.value))}
                value={playbackRate}
              >
                {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                  <option key={rate} value={rate}>
                    {rate}×
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-center gap-2">
              <button
                aria-label={isMuted || volume === 0 ? "Unmute" : "Mute"}
                className="rounded-full p-1.5 text-white/60 transition hover:text-white focus-visible:outline-2 focus-visible:outline-violet-300"
                onClick={() => setIsMuted((muted) => !muted)}
                type="button"
              >
                <Icon className="h-5 w-5">
                  {isMuted || volume === 0 ? (
                    <>
                      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
                      <path d="m17 9 4 6" />
                      <path d="m21 9-4 6" />
                    </>
                  ) : (
                    <>
                      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
                      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                      <path d="M19 5a10 10 0 0 1 0 14" />
                    </>
                  )}
                </Icon>
              </button>
              <label className="sr-only" htmlFor="song-volume">
                Volume
              </label>
              <input
                className="player-range h-1 w-20 cursor-pointer appearance-none rounded-full bg-white/15"
                id="song-volume"
                max="1"
                min="0"
                onChange={handleVolumeChange}
                step="0.01"
                style={{ "--range-progress": `${volume * 100}%` }}
                type="range"
                value={volume}
              />
            </div>
          </div>

          {playbackError && (
            <p aria-live="polite" className="mt-4 text-sm text-rose-300">
              {playbackError}
            </p>
          )}
        </div>
      </div>
    </section>
  );
};

export default Player;
