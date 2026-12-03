import UseSong from "../features/home/hooks/UseSong";
import { formatDuration } from "../utils/formatters";
import AttributionBadge from "./AttributionBadge";
import {
  HeartIcon,
  MusicNoteIcon,
  PauseIcon,
  PlayIcon,
  SparklesIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from "./Icons";

/**
 * Reusable TrackCard supporting `grid` (editorial card) and `row` (compact tracklist)
 * layouts with integrated Playback, Favorite, Like/Dislike, Why This Song, and Jamendo attribution.
 */
const TrackCard = ({
  track,
  queue = [],
  queueTitle = "Curated Queue",
  variant = "grid",
  onWhyThisSong,
}) => {
  const {
    song,
    isPlaying,
    audioRef,
    playTrack,
    favoriteIds,
    likedIds,
    dislikedIds,
    toggleFavorite,
    sendFeedback,
  } = UseSong();

  const isCurrent = song?.providerTrackId === track.providerTrackId;
  const isCurrentPlaying = isCurrent && isPlaying;
  const isFav = favoriteIds.has(track.providerTrackId);
  const isLiked = likedIds.has(track.providerTrackId);
  const isDisliked = dislikedIds.has(track.providerTrackId);

  const handlePlayToggle = () => {
    if (isCurrent && audioRef.current) {
      if (audioRef.current.paused) {
        audioRef.current.play().catch(() => {});
      } else {
        audioRef.current.pause();
      }
      return;
    }
    playTrack(track, queue.length ? queue : [track], queueTitle);
  };

  const primaryTag =
    track.moodTags?.[0] || track.genreTags?.[0] || track.speed || "Jamendo";

  if (variant === "row") {
    return (
      <div
        className={`group flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition ${
          isCurrent
            ? "border-[#314C3B]/40 bg-[#EEEAE0]/70"
            : "border-[#E3DFD5] bg-white hover:border-[#73856A]/50"
        }`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            type="button"
            onClick={handlePlayToggle}
            aria-label={isCurrentPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition cursor-pointer ${
              isCurrentPlaying
                ? "bg-[#314C3B] text-white"
                : "bg-[#EEEAE0] text-[#20251F] hover:bg-[#314C3B] hover:text-white"
            }`}
          >
            {isCurrentPlaying ? (
              <PauseIcon className="h-4 w-4" />
            ) : (
              <PlayIcon className="h-4 w-4 ml-0.5" />
            )}
          </button>

          {track.artworkUrl ? (
            <img
              src={track.artworkUrl}
              alt={`${track.title} cover`}
              className="h-11 w-11 shrink-0 rounded-lg object-cover border border-[#E3DFD5]"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#EEEAE0] text-[#314C3B]">
              <MusicNoteIcon className="h-5 w-5" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-semibold text-[#20251F]">
                {track.title}
              </p>
              {track.shiftStage && (
                <span className="hidden rounded-full bg-[#EEEAE0] px-2 py-0.5 text-xs font-semibold text-[#314C3B] sm:inline-block">
                  {track.shiftStage}
                </span>
              )}
            </div>
            <p className="truncate text-xs text-[#73856A]">{track.artist}</p>
            <div className="mt-0.5 hidden sm:block">
              <AttributionBadge track={track} compact />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="hidden rounded-full bg-[#F7F5EF] px-2.5 py-0.5 text-xs font-medium capitalize text-[#73856A] md:inline-block">
            {primaryTag}
          </span>

          {onWhyThisSong && (
            <button
              type="button"
              onClick={() => onWhyThisSong(track)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E3DFD5] bg-[#F7F5EF] px-2.5 py-1 text-xs font-medium text-[#20251F] transition hover:border-[#314C3B] hover:text-[#314C3B] cursor-pointer"
            >
              <SparklesIcon className="h-3.5 w-3.5 text-[#C18B54]" />
              <span className="hidden sm:inline">Why this song?</span>
            </button>
          )}

          <button
            type="button"
            aria-label={`Like ${track.title}`}
            onClick={() => sendFeedback(track, "like")}
            className={`rounded-lg p-1.5 transition cursor-pointer ${
              isLiked
                ? "bg-[#314C3B]/15 text-[#314C3B]"
                : "text-[#73856A] hover:bg-[#EEEAE0] hover:text-[#20251F]"
            }`}
          >
            <ThumbsUpIcon className="h-4 w-4" />
          </button>

          <button
            type="button"
            aria-label={`Dislike ${track.title}`}
            onClick={() => sendFeedback(track, "dislike")}
            className={`rounded-lg p-1.5 transition cursor-pointer ${
              isDisliked
                ? "bg-[#C18B54]/20 text-[#9c642d]"
                : "text-[#73856A] hover:bg-[#EEEAE0] hover:text-[#20251F]"
            }`}
          >
            <ThumbsDownIcon className="h-4 w-4" />
          </button>

          <button
            type="button"
            aria-label={isFav ? `Remove ${track.title} from favorites` : `Save ${track.title} to favorites`}
            onClick={() => toggleFavorite(track)}
            className={`rounded-lg p-1.5 transition cursor-pointer ${
              isFav
                ? "text-[#C18B54]"
                : "text-[#73856A] hover:bg-[#EEEAE0] hover:text-[#20251F]"
            }`}
          >
            <HeartIcon className="h-4 w-4" filled={isFav} />
          </button>

          <span className="w-10 text-right text-xs tabular-nums text-[#73856A]">
            {formatDuration(track.duration)}
          </span>
        </div>
      </div>
    );
  }

  // Editorial card variant
  return (
    <article
      className={`group flex flex-col justify-between rounded-2xl border bg-white p-3.5 transition ${
        isCurrent
          ? "border-[#314C3B] shadow-sm"
          : "border-[#E3DFD5] hover:border-[#73856A]/60 hover:shadow-sm"
      }`}
    >
      <div>
        <div className="relative mb-3 aspect-square w-full overflow-hidden rounded-xl bg-[#EEEAE0]">
          {track.artworkUrl ? (
            <img
              src={track.artworkUrl}
              alt={`${track.title} artwork`}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[#314C3B]">
              <MusicNoteIcon className="h-10 w-10" />
            </div>
          )}

          <button
            type="button"
            onClick={handlePlayToggle}
            aria-label={isCurrentPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
            className="absolute right-2.5 bottom-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-[#314C3B] text-white shadow-md transition hover:scale-105 hover:bg-[#24392C] cursor-pointer"
          >
            {isCurrentPlaying ? (
              <PauseIcon className="h-4 w-4" />
            ) : (
              <PlayIcon className="h-4 w-4 ml-0.5" />
            )}
          </button>

          {track.matchScore !== undefined && (
            <span className="absolute top-2.5 left-2.5 rounded-full bg-[#171C18]/80 px-2.5 py-0.5 text-xs font-semibold text-[#F7F5EF] backdrop-blur-xs">
              {track.matchScore}% Match
            </span>
          )}
        </div>

        <h3 className="truncate text-sm font-bold text-[#20251F]">{track.title}</h3>
        <p className="truncate text-xs text-[#73856A]">{track.artist}</p>
      </div>

      <div className="mt-3 space-y-2 border-t border-[#E3DFD5]/70 pt-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate rounded-full bg-[#F7F5EF] px-2.5 py-0.5 text-xs font-medium capitalize text-[#73856A]">
            {primaryTag} · {formatDuration(track.duration)}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label={`Like ${track.title}`}
              onClick={() => sendFeedback(track, "like")}
              className={`rounded-md p-1 transition cursor-pointer ${
                isLiked ? "text-[#314C3B]" : "text-[#73856A] hover:text-[#20251F]"
              }`}
            >
              <ThumbsUpIcon className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
              onClick={() => toggleFavorite(track)}
              className={`rounded-md p-1 transition cursor-pointer ${
                isFav ? "text-[#C18B54]" : "text-[#73856A] hover:text-[#20251F]"
              }`}
            >
              <HeartIcon className="h-3.5 w-3.5" filled={isFav} />
            </button>
            {onWhyThisSong && (
              <button
                type="button"
                aria-label="Why this song?"
                onClick={() => onWhyThisSong(track)}
                className="rounded-md p-1 text-[#73856A] hover:text-[#314C3B] cursor-pointer"
                title="Why this song?"
              >
                <SparklesIcon className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
        <AttributionBadge track={track} compact />
      </div>
    </article>
  );
};

export default TrackCard;
