import { useEffect, useState } from "react";
import UseSong from "../features/home/hooks/UseSong";
import AttributionBadge from "./AttributionBadge";
import {
  HeartIcon,
  MusicNoteIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
  RepeatIcon,
  ShuffleIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
  VolumeIcon,
} from "./Icons";
import { formatDuration } from "../utils/formatters";

/**
 * Persistent music player bar + expandable full-screen listening studio.
 * Preserves SYORA's HTML5 `<audio>` architecture while extending it with
 * queue navigation, shuffle, repeat, favorites, feedback, Jamendo attribution,
 * and automatic expired-stream recovery.
 */
const PlayerBar = () => {
  const {
    audioRef,
    song,
    queue,
    queueTitle,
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
    favoriteIds,
    likedIds,
    toggleFavorite,
    sendFeedback,
    playTrack,
    playNext,
    playPrevious,
    handleStreamError,
  } = UseSong();

  const [playbackRate, setPlaybackRate] = useState(1);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.muted = isMuted;
    }
  }, [audioRef, isMuted, volume]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [audioRef, playbackRate]);

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio || !song?.streamingUrl) return;

    if (audio.paused) {
      setPlaybackError("");
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
        setPlaybackError("Unable to start playback. Click play again to retry.");
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const handleSeek = (event) => {
    const nextTime = Number(event.target.value);
    if (!audioRef.current) return;
    audioRef.current.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handleVolumeChange = (event) => {
    const nextVol = Number(event.target.value);
    setVolume(nextVol);
    setIsMuted(nextVol === 0);
  };

  const cycleRepeat = () => {
    setRepeatMode((prev) =>
      prev === "off" ? "all" : prev === "all" ? "one" : "off"
    );
  };

  const progress = duration ? Math.min(100, (currentTime / duration) * 100) : 0;
  const isFav = song?.providerTrackId ? favoriteIds.has(song.providerTrackId) : false;
  const isLiked = song?.providerTrackId ? likedIds.has(song.providerTrackId) : false;

  return (
    <>
      {/* Single shared audio element kept mounted across route transitions */}
      <audio
        key={song?.streamingUrl || "empty"}
        ref={audioRef}
        src={song?.streamingUrl || undefined}
        onLoadStart={() => {
          setCurrentTime(0);
          setDuration(0);
          setPlaybackError("");
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => playNext(false)}
        onError={handleStreamError}
      />

      {/* Expanded Listening Studio Drawer / Modal */}
      {isExpandedPlayer && song && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-[#F7F5EF] p-4 sm:p-8"
          role="dialog"
          aria-label="Expanded music player"
        >
          <div className="mx-auto max-w-6xl">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsExpandedPlayer(false)}
                  className="rounded-xl border border-[#E3DFD5] bg-white px-3.5 py-2 text-xs font-semibold text-[#20251F] hover:bg-[#EEEAE0] cursor-pointer"
                >
                  ← Minimize Player
                </button>
                <span className="hidden rounded-full bg-[#EEEAE0] px-3 py-1 text-xs font-semibold text-[#314C3B] sm:inline-block">
                  {queueTitle}
                </span>
              </div>
              <AttributionBadge track={song} />
            </div>

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(300px,0.85fr)]">
              {/* Left: Album Artwork & Controls */}
              <div className="rounded-3xl border border-[#E3DFD5] bg-white p-6 sm:p-8">
                <div className="mx-auto mb-6 aspect-square max-w-[340px] overflow-hidden rounded-2xl border border-[#E3DFD5] bg-[#EEEAE0] shadow-lg">
                  {song.artworkUrl ? (
                    <img
                      src={song.artworkUrl}
                      alt={`${song.title} artwork`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#314C3B]">
                      <MusicNoteIcon className="h-16 w-16" />
                    </div>
                  )}
                </div>

                <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="truncate text-2xl font-bold text-[#20251F]">
                      {song.title}
                    </h2>
                    <p className="mt-1 text-sm text-[#73856A]">
                      {song.artist}
                      {song.album ? ` · ${song.album}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => sendFeedback(song, "like")}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                        isLiked
                          ? "border-[#314C3B] bg-[#314C3B]/10 text-[#314C3B]"
                          : "border-[#E3DFD5] bg-[#F7F5EF] text-[#20251F]"
                      }`}
                    >
                      <ThumbsUpIcon className="h-3.5 w-3.5" />
                      Like
                    </button>
                    <button
                      type="button"
                      onClick={() => sendFeedback(song, "dislike")}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E3DFD5] bg-[#F7F5EF] px-3 py-1.5 text-xs font-semibold text-[#73856A] hover:text-[#20251F] cursor-pointer"
                    >
                      <ThumbsDownIcon className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(song)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                        isFav
                          ? "border-[#C18B54] bg-[#C18B54]/15 text-[#9c642d]"
                          : "border-[#E3DFD5] bg-[#F7F5EF] text-[#20251F]"
                      }`}
                    >
                      <HeartIcon className="h-3.5 w-3.5" filled={isFav} />
                      {isFav ? "Saved" : "Favourite"}
                    </button>
                  </div>
                </div>

                {/* Progress Seek Bar */}
                <div className="mb-5">
                  <input
                    aria-label="Seek track position"
                    type="range"
                    min="0"
                    max={duration || 0}
                    value={Math.min(currentTime, duration || 0)}
                    onChange={handleSeek}
                    style={{ "--range-progress": `${progress}%` }}
                    className="intensity-range h-1.5 w-full cursor-pointer appearance-none rounded-full"
                  />
                  <div className="mt-1.5 flex justify-between text-xs tabular-nums text-[#73856A]">
                    <span>{formatDuration(currentTime)}</span>
                    <span>{formatDuration(duration || song.duration)}</span>
                  </div>
                </div>

                {/* Transport Controls */}
                <div className="mb-5 flex items-center justify-center gap-5">
                  <button
                    type="button"
                    aria-label="Toggle shuffle"
                    onClick={() => setShuffle((s) => !s)}
                    className={`rounded-full p-2 transition cursor-pointer ${
                      shuffle ? "bg-[#314C3B]/15 text-[#314C3B]" : "text-[#73856A] hover:text-[#20251F]"
                    }`}
                  >
                    <ShuffleIcon className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Previous track"
                    onClick={playPrevious}
                    className="rounded-full p-2 text-[#20251F] hover:bg-[#EEEAE0] cursor-pointer"
                  >
                    <PrevIcon className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label={isPlaying ? "Pause" : "Play"}
                    onClick={togglePlayback}
                    className="flex h-14 w-14 items-center justify-center rounded-full bg-[#314C3B] text-white shadow-md hover:bg-[#24392C] cursor-pointer"
                  >
                    {isPlaying ? (
                      <PauseIcon className="h-6 w-6" />
                    ) : (
                      <PlayIcon className="h-6 w-6 ml-0.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label="Next track"
                    onClick={() => playNext(true)}
                    className="rounded-full p-2 text-[#20251F] hover:bg-[#EEEAE0] cursor-pointer"
                  >
                    <NextIcon className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Repeat mode: ${repeatMode}`}
                    onClick={cycleRepeat}
                    className={`relative rounded-full p-2 transition cursor-pointer ${
                      repeatMode !== "off"
                        ? "bg-[#314C3B]/15 text-[#314C3B]"
                        : "text-[#73856A] hover:text-[#20251F]"
                    }`}
                  >
                    <RepeatIcon className="h-5 w-5" />
                    {repeatMode === "one" && (
                      <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#314C3B] text-[9px] font-bold text-white">
                        1
                      </span>
                    )}
                  </button>
                </div>

                {/* Playback Speed & Volume */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E3DFD5] pt-4">
                  <div className="flex items-center gap-2 text-xs text-[#73856A]">
                    <span>Speed:</span>
                    <select
                      aria-label="Playback speed"
                      value={playbackRate}
                      onChange={(e) => setPlaybackRate(Number(e.target.value))}
                      className="rounded-lg border border-[#E3DFD5] bg-[#F7F5EF] px-2 py-1 text-xs font-medium text-[#20251F]"
                    >
                      {[0.75, 1, 1.25, 1.5].map((r) => (
                        <option key={r} value={r}>
                          {r}×
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={isMuted ? "Unmute" : "Mute"}
                      onClick={() => setIsMuted((m) => !m)}
                      className="text-[#73856A] hover:text-[#20251F] cursor-pointer"
                    >
                      <VolumeIcon className="h-4 w-4" muted={isMuted || volume === 0} />
                    </button>
                    <input
                      aria-label="Volume"
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={isMuted ? 0 : volume}
                      onChange={handleVolumeChange}
                      style={{ "--range-progress": `${(isMuted ? 0 : volume) * 100}%` }}
                      className="intensity-range h-1.5 w-24 cursor-pointer appearance-none rounded-full"
                    />
                  </div>
                </div>

                {playbackError && (
                  <p className="mt-3 text-xs font-medium text-[#9c4221]" role="alert">
                    {playbackError}
                  </p>
                )}
              </div>

              {/* Right: Up Next Queue */}
              <div className="rounded-3xl border border-[#E3DFD5] bg-white p-5">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#73856A]">
                      UP NEXT · QUEUE
                    </p>
                    <h3 className="text-base font-bold text-[#20251F]">{queueTitle}</h3>
                  </div>
                  <span className="rounded-full bg-[#EEEAE0] px-2.5 py-0.5 text-xs font-semibold text-[#314C3B]">
                    {queue.length} Tracks
                  </span>
                </div>

                <div className="max-h-[430px] space-y-2 overflow-y-auto pr-1">
                  {queue.map((item) => {
                    const active = item.providerTrackId === song.providerTrackId;
                    return (
                      <button
                        key={item.providerTrackId}
                        type="button"
                        onClick={() => playTrack(item)}
                        className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition cursor-pointer ${
                          active
                            ? "border-[#314C3B] bg-[#EEEAE0]/70"
                            : "border-transparent hover:bg-[#F7F5EF]"
                        }`}
                      >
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
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#20251F]">
                            {item.title}
                          </p>
                          <p className="truncate text-xs text-[#73856A]">{item.artist}</p>
                        </div>
                        <span className="text-xs tabular-nums text-[#73856A]">
                          {formatDuration(item.duration)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Persistent Compact Dark Bottom Player Bar (sits cleanly above mobile bottom nav) */}
      {song && (
        <div
          aria-label="Persistent music player"
          className="fixed right-0 bottom-16 left-0 z-40 border-t border-white/10 bg-[#171C18] px-3 py-2.5 text-[#F7F5EF] shadow-2xl lg:bottom-0 lg:left-60 lg:px-6"
        >
          {playbackError && (
            <div className="mb-1.5 rounded-lg bg-[#C18B54]/20 px-3 py-1 text-center text-xs text-[#F7F5EF]">
              {playbackError}
            </div>
          )}
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            {/* Track Info & Attribution */}
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => setIsExpandedPlayer(true)}
                className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#314C3B]/40 cursor-pointer"
                title="Expand player & queue"
              >
                {song.artworkUrl ? (
                  <img
                    src={song.artworkUrl}
                    alt={`${song.title} cover`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <MusicNoteIcon className="h-5 w-5 text-[#F7F5EF]" />
                  </div>
                )}
              </button>

              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => setIsExpandedPlayer(true)}
                  className="block max-w-full truncate text-left text-sm font-semibold text-white hover:underline cursor-pointer"
                >
                  {song.title}
                </button>
                <p className="truncate text-xs text-[#F7F5EF]/65">{song.artist}</p>
                <div className="hidden md:block">
                  <AttributionBadge track={song} compact dark />
                </div>
              </div>

              <button
                type="button"
                aria-label={isFav ? "Remove from favorites" : "Save to favorites"}
                onClick={() => toggleFavorite(song)}
                className={`ml-1 hidden rounded-full p-1.5 sm:inline-flex cursor-pointer ${
                  isFav ? "text-[#C18B54]" : "text-white/60 hover:text-white"
                }`}
              >
                <HeartIcon className="h-4 w-4" filled={isFav} />
              </button>
            </div>

            {/* Center Transport & Progress */}
            <div className="flex flex-col items-center gap-1.5 sm:flex-1 sm:max-w-md">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Toggle shuffle"
                  onClick={() => setShuffle((s) => !s)}
                  className={`hidden rounded-full p-1 sm:inline-flex cursor-pointer ${
                    shuffle ? "text-[#C18B54]" : "text-white/60 hover:text-white"
                  }`}
                >
                  <ShuffleIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Previous track"
                  onClick={playPrevious}
                  className="rounded-full p-1 text-white/75 hover:text-white cursor-pointer"
                >
                  <PrevIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label={isPlaying ? "Pause" : "Play"}
                  onClick={togglePlayback}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#314C3B] text-white transition hover:bg-[#3f624c] cursor-pointer"
                >
                  {isPlaying ? (
                    <PauseIcon className="h-4 w-4" />
                  ) : (
                    <PlayIcon className="h-4 w-4 ml-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  aria-label="Next track"
                  onClick={() => playNext(true)}
                  className="rounded-full p-1 text-white/75 hover:text-white cursor-pointer"
                >
                  <NextIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label={`Repeat: ${repeatMode}`}
                  onClick={cycleRepeat}
                  className={`hidden rounded-full p-1 sm:inline-flex cursor-pointer ${
                    repeatMode !== "off" ? "text-[#C18B54]" : "text-white/60 hover:text-white"
                  }`}
                >
                  <RepeatIcon className="h-4 w-4" />
                </button>
              </div>

              <div className="hidden w-full items-center gap-2 sm:flex">
                <span className="w-10 text-right text-xs tabular-nums text-white/65">
                  {formatDuration(currentTime)}
                </span>
                <input
                  aria-label="Seek audio"
                  type="range"
                  min="0"
                  max={duration || 0}
                  value={Math.min(currentTime, duration || 0)}
                  onChange={handleSeek}
                  style={{ "--range-progress": `${progress}%` }}
                  className="player-range h-1 flex-1 cursor-pointer appearance-none rounded-full"
                />
                <span className="w-10 text-xs tabular-nums text-white/65">
                  {formatDuration(duration || song.duration)}
                </span>
              </div>
            </div>

            {/* Right: Volume & Expand */}
            <div className="hidden flex-1 items-center justify-end gap-3 md:flex">
              <button
                type="button"
                aria-label={isMuted ? "Unmute" : "Mute"}
                onClick={() => setIsMuted((m) => !m)}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <VolumeIcon className="h-4 w-4" muted={isMuted || volume === 0} />
              </button>
              <input
                aria-label="Volume"
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                style={{ "--range-progress": `${(isMuted ? 0 : volume) * 100}%` }}
                className="player-range h-1 w-20 cursor-pointer appearance-none rounded-full"
              />
              <button
                type="button"
                onClick={() => setIsExpandedPlayer(true)}
                className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-white/85 hover:bg-white/10 cursor-pointer"
              >
                Queue ({queue.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PlayerBar;
