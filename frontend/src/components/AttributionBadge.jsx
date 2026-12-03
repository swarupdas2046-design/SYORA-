import { ExternalLinkIcon } from "./Icons";

/**
 * Displays mandatory Jamendo content attribution and Creative Commons
 * licence links for every third-party track shown in SYORA.
 */
const AttributionBadge = ({ track, compact = false, dark = false }) => {
  if (!track) return null;

  return (
    <div
      className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs ${
        dark ? "text-[#F7F5EF]/75" : "text-[#73856A]"
      }`}
    >
      <span>
        Stream via <strong className={dark ? "text-[#F7F5EF]/90" : "text-[#20251F]"}>Jamendo</strong>
      </span>
      {track.providerTrackUrl && (
        <a
          href={track.providerTrackUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className={`inline-flex items-center gap-1 underline-offset-2 hover:underline ${
            dark ? "text-[#C18B54]" : "text-[#314C3B]"
          }`}
        >
          Track Page
          <ExternalLinkIcon className="h-3 w-3" />
        </a>
      )}
      {!compact && track.licenseUrl && (
        <a
          href={track.licenseUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className={`inline-flex items-center gap-1 underline-offset-2 hover:underline ${
            dark ? "text-[#F7F5EF]/75" : "text-[#73856A]"
          }`}
        >
          CC Licence
          <ExternalLinkIcon className="h-3 w-3" />
        </a>
      )}
    </div>
  );
};

export default AttributionBadge;
