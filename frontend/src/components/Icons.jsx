/**
 * Lightweight inline SVG icon primitives so SYORA avoids extra icon dependencies
 * while maintaining crisp, consistent line weight across all screens.
 */
export const SvgIcon = ({ children, className = "h-5 w-5", strokeWidth = 1.8 }) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth={strokeWidth}
    viewBox="0 0 24 24"
  >
    {children}
  </svg>
);

export const HomeIcon = ({ className }) => (
  <SvgIcon className={className}>
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
  </SvgIcon>
);

export const ExploreIcon = ({ className }) => (
  <SvgIcon className={className}>
    <circle cx="12" cy="12" r="9" />
    <polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5" />
  </SvgIcon>
);

export const FaceScanIcon = ({ className }) => (
  <SvgIcon className={className}>
    <path d="M4 8V6a2 2 0 0 1 2-2h2" />
    <path d="M16 4h2a2 2 0 0 1 2 2v2" />
    <path d="M20 16v2a2 2 0 0 1-2 2h-2" />
    <path d="M8 20H6a2 2 0 0 1-2-2v-2" />
    <circle cx="9.5" cy="10" r="0.8" fill="currentColor" />
    <circle cx="14.5" cy="10" r="0.8" fill="currentColor" />
    <path d="M9 14.5c.8 1 1.8 1.5 3 1.5s2.2-.5 3-1.5" />
  </SvgIcon>
);

export const JournalIcon = ({ className }) => (
  <SvgIcon className={className}>
    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
    <path d="M8 7h8" />
    <path d="M8 11h5" />
  </SvgIcon>
);

export const HeartIcon = ({ className, filled = false }) => (
  <SvgIcon className={className}>
    <path
      d="M19.5 12.57 12 20l-7.5-7.43A4.9 4.9 0 0 1 11.4 5.6L12 6.2l.6-.6a4.9 4.9 0 0 1 6.9 6.97Z"
      fill={filled ? "currentColor" : "none"}
    />
  </SvgIcon>
);

export const DocsIcon = ({ className }) => (
  <SvgIcon className={className}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <path d="M14 2v6h6" />
    <path d="M8 13h8" />
    <path d="M8 17h6" />
  </SvgIcon>
);

export const SettingsIcon = ({ className }) => (
  <SvgIcon className={className}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
  </SvgIcon>
);

export const HelpIcon = ({ className }) => (
  <SvgIcon className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9.5a2.5 2.5 0 0 1 4.9.8c0 1.6-2.4 2.1-2.4 3.4" />
    <circle cx="12" cy="17" r="0.7" fill="currentColor" />
  </SvgIcon>
);

export const LogoutIcon = ({ className }) => (
  <SvgIcon className={className}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <path d="m16 17 5-5-5-5" />
    <path d="M21 12H9" />
  </SvgIcon>
);

export const SearchIcon = ({ className }) => (
  <SvgIcon className={className}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </SvgIcon>
);

export const PlayIcon = ({ className }) => (
  <SvgIcon className={className}>
    <polygon points="7 5 19 12 7 19 7 5" fill="currentColor" />
  </SvgIcon>
);

export const PauseIcon = ({ className }) => (
  <SvgIcon className={className}>
    <path d="M9 5v14" strokeWidth={2.4} />
    <path d="M15 5v14" strokeWidth={2.4} />
  </SvgIcon>
);

export const PrevIcon = ({ className }) => (
  <SvgIcon className={className}>
    <path d="M6 6v12" />
    <polygon points="18 6 9 12 18 18 18 6" fill="currentColor" />
  </SvgIcon>
);

export const NextIcon = ({ className }) => (
  <SvgIcon className={className}>
    <path d="M18 6v12" />
    <polygon points="6 6 15 12 6 18 6 6" fill="currentColor" />
  </SvgIcon>
);

export const ShuffleIcon = ({ className }) => (
  <SvgIcon className={className}>
    <path d="M16 3h5v5" />
    <path d="M4 20 21 3" />
    <path d="M21 16v5h-5" />
    <path d="M15 15 21 21" />
    <path d="M4 4 9 9" />
  </SvgIcon>
);

export const RepeatIcon = ({ className }) => (
  <SvgIcon className={className}>
    <path d="m17 2 4 4-4 4" />
    <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
    <path d="m7 22-4-4 4-4" />
    <path d="M21 13v1a4 4 0 0 1-4 4H3" />
  </SvgIcon>
);

export const VolumeIcon = ({ className, muted = false }) => (
  <SvgIcon className={className}>
    <path d="M11 5 6 9H3v6h3l5 4V5Z" />
    {muted ? (
      <>
        <path d="m17 9 4 6" />
        <path d="m21 9-4 6" />
      </>
    ) : (
      <>
        <path d="M15.5 8.5a5 5 0 0 1 0 7" />
        <path d="M18.5 5.5a9 9 0 0 1 0 13" />
      </>
    )}
  </SvgIcon>
);

export const SparklesIcon = ({ className }) => (
  <SvgIcon className={className}>
    <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" />
  </SvgIcon>
);

export const ThumbsUpIcon = ({ className }) => (
  <SvgIcon className={className}>
    <path d="M7 10v11" />
    <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
  </SvgIcon>
);

export const ThumbsDownIcon = ({ className }) => (
  <SvgIcon className={className}>
    <path d="M17 14V3" />
    <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" />
  </SvgIcon>
);

export const MusicNoteIcon = ({ className }) => (
  <SvgIcon className={className}>
    <path d="M9 18V5l12-2v13" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="16" r="3" />
  </SvgIcon>
);

export const ExternalLinkIcon = ({ className }) => (
  <SvgIcon className={className}>
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <path d="M15 3h6v6" />
    <path d="M10 14 21 3" />
  </SvgIcon>
);

export const UserIcon = ({ className }) => (
  <SvgIcon className={className}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c1.6-3.5 4.4-5 8-5s6.4 1.5 8 5" />
  </SvgIcon>
);
