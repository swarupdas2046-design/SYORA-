/**
 * Consistent SYORA wordmark and circular waveform badge.
 * Supports `light` (ivory/white on dark or photo) and `dark` (forest green on ivory).
 */
const SyoraLogo = ({ variant = "dark", showTagline = false, compact = false }) => {
  const isLight = variant === "light";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
          isLight
            ? "bg-white/95 text-[#1E3528] shadow-sm"
            : "bg-[#314C3B] text-[#F7F5EF]"
        }`}
      >
        <svg
          aria-hidden="true"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path d="M5 10v4" />
          <path d="M9 7v10" />
          <path d="M13 4v16" />
          <path d="M17 8v8" />
          <path d="M20 11v2" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <span
            className={`block text-sm font-bold tracking-[0.18em] ${
              isLight ? "text-white" : "text-[#20251F]"
            }`}
          >
            SYORA
          </span>
          {showTagline && (
            <span
              className={`block text-xs ${
                isLight ? "text-white/85" : "text-[#73856A]"
              }`}
            >
              Feel Your Mood. Find Your Music.
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default SyoraLogo;
