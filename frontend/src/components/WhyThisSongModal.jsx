import AttributionBadge from "./AttributionBadge";
import { MusicNoteIcon, SparklesIcon } from "./Icons";

/**
 * Explains why SYORA recommended a specific track using only real
 * matching factors computed by the rule-based engine.
 */
const WhyThisSongModal = ({ track, onClose }) => {
  if (!track) return null;

  const why = track.whyThisSong || {
    summary: "Selected from the Jamendo catalogue based on your active listening filters.",
    factors: ["Catalogue Discovery"],
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171C18]/55 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="why-song-title"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#E3DFD5] bg-[#F7F5EF] p-6 text-[#20251F] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EEEAE0] px-3 py-1 text-xs font-semibold text-[#314C3B]">
            <SparklesIcon className="h-3.5 w-3.5 text-[#C18B54]" />
            Why This Song?
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-xs font-medium text-[#73856A] hover:bg-[#EEEAE0] hover:text-[#20251F] cursor-pointer"
          >
            Close
          </button>
        </div>

        <div className="mb-4 flex items-center gap-3.5 rounded-xl border border-[#E3DFD5] bg-white p-3">
          {track.artworkUrl ? (
            <img
              src={track.artworkUrl}
              alt={`${track.title} artwork`}
              className="h-14 w-14 shrink-0 rounded-lg object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-[#EEEAE0] text-[#314C3B]">
              <MusicNoteIcon className="h-6 w-6" />
            </div>
          )}
          <div className="min-w-0">
            <h3 id="why-song-title" className="truncate text-base font-bold text-[#20251F]">
              {track.title}
            </h3>
            <p className="truncate text-sm text-[#73856A]">{track.artist}</p>
            {track.matchScore !== undefined && (
              <p className="mt-0.5 text-xs font-semibold text-[#314C3B]">
                Rule-Based Match Score: {track.matchScore}%
              </p>
            )}
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[#20251F]/90">{why.summary}</p>

        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#73856A]">
            Matching Factors
          </p>
          <div className="flex flex-wrap gap-2">
            {(why.factors || []).map((factor) => (
              <span
                key={factor}
                className="rounded-full border border-[#E3DFD5] bg-white px-3 py-1 text-xs font-medium text-[#314C3B]"
              >
                {factor}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-[#E3DFD5] bg-[#EEEAE0]/60 p-3 text-xs text-[#20251F]/80">
          <p className="font-semibold text-[#20251F]">Metadata Transparency</p>
          <p className="mt-1">
            Speed: <span className="font-medium">{track.speed || "Unknown"}</span> · Language:{" "}
            <span className="font-medium">{track.language ? track.language.toUpperCase() : "Unknown"}</span>
            {track.genreTags?.length > 0 && ` · Genres: ${track.genreTags.slice(0, 3).join(", ")}`}
          </p>
        </div>

        <div className="mt-4 border-t border-[#E3DFD5] pt-3">
          <AttributionBadge track={track} />
        </div>
      </div>
    </div>
  );
};

export default WhyThisSongModal;
