import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router";
import useAuth from "../features/auth/hooks/useAuth";
import UseSong from "../features/home/hooks/UseSong";
import {
  DocsIcon,
  ExploreIcon,
  FaceScanIcon,
  HeartIcon,
  HelpIcon,
  HomeIcon,
  JournalIcon,
  LogoutIcon,
  SearchIcon,
  SettingsIcon,
  UserIcon,
} from "./Icons";
import PlayerBar from "./PlayerBar";
import SyoraLogo from "./SyoraLogo";

const PRIMARY_NAV = [
  { to: "/home", label: "Home", icon: HomeIcon },
  { to: "/explore", label: "Explore Music", icon: ExploreIcon },
  { to: "/detect", label: "Face Detection", icon: FaceScanIcon },
  { to: "/journal", label: "Vibe Journal", icon: JournalIcon },
  { to: "/favorites", label: "My Favorites", icon: HeartIcon },
  { to: "/docs", label: "Documentation", icon: DocsIcon },
];

const MOBILE_NAV = [
  { to: "/home", label: "Home", icon: HomeIcon },
  { to: "/explore", label: "Explore", icon: ExploreIcon },
  { to: "/detect", label: "Detect", icon: FaceScanIcon },
  { to: "/journal", label: "Journal", icon: JournalIcon },
  { to: "/favorites", label: "Favorites", icon: HeartIcon },
];

/**
 * Authenticated application shell matching SYORA's Warm Minimalism layout:
 * - Fixed desktop left sidebar (240px)
 * - Global top search & profile bar
 * - Compact mobile header & bottom navigation bar
 * - Persistent bottom music player spaced safely above mobile navigation
 */
const AppShell = () => {
  const { user, handleLogout } = useAuth();
  const { song, activeMood } = UseSong();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      navigate("/explore");
      return;
    }
    navigate(`/explore?q=${encodeURIComponent(trimmed)}`);
  };

  const onLogout = async () => {
    await handleLogout();
    navigate("/login", { replace: true });
  };

  const initials = (user?.name || "S")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#F7F5EF] text-[#20251F]">
      {/* Desktop Left Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col justify-between border-r border-[#E3DFD5] bg-[#FAF8F3] px-4 py-5 lg:flex">
        <div>
          <div className="mb-7 px-2">
            <NavLink to="/home">
              <SyoraLogo />
            </NavLink>
          </div>

          <nav aria-label="Main navigation" className="space-y-1">
            {PRIMARY_NAV.map((item) => {
              const IconComp = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-[#314C3B] text-white shadow-xs"
                        : "text-[#20251F]/80 hover:bg-[#EEEAE0] hover:text-[#20251F]"
                    }`
                  }
                >
                  <IconComp className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="space-y-1 border-t border-[#E3DFD5] pt-4">
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                isActive
                  ? "bg-[#314C3B] text-white"
                  : "text-[#20251F]/75 hover:bg-[#EEEAE0]"
              }`
            }
          >
            <SettingsIcon className="h-4 w-4" />
            <span>Settings</span>
          </NavLink>
          <NavLink
            to="/docs#troubleshooting"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-[#20251F]/75 hover:bg-[#EEEAE0]"
          >
            <HelpIcon className="h-4 w-4" />
            <span>Help</span>
          </NavLink>
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-left text-sm font-medium text-[#20251F]/75 hover:bg-[#EEEAE0] cursor-pointer"
          >
            <LogoutIcon className="h-4 w-4" />
            <span>Logout</span>
          </button>

          <NavLink
            to="/profile"
            className="mt-3 flex items-center gap-3 rounded-2xl border border-[#E3DFD5] bg-white p-2.5 transition hover:border-[#73856A]"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#314C3B] text-xs font-bold text-white">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#20251F]">
                {user?.name || "Listener"}
              </p>
              <p className="truncate text-xs text-[#73856A]">
                {user?.listenerLabel || "Mindful Listener"}
              </p>
            </div>
          </NavLink>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-60">
        {/* Top Bar (Desktop + Mobile) */}
        <header className="sticky top-0 z-20 border-b border-[#E3DFD5] bg-[#F7F5EF]/95 px-4 py-3 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <div className="flex items-center gap-3 lg:hidden">
              <NavLink to="/home">
                <SyoraLogo compact />
              </NavLink>
            </div>

            <form
              onSubmit={handleGlobalSearch}
              className="relative flex-1 max-w-md"
            >
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#73856A]" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search songs, artists, moods..."
                aria-label="Search music"
                className="w-full rounded-xl border border-[#E3DFD5] bg-white py-2 pr-4 pl-10 text-sm text-[#20251F] placeholder-[#73856A] outline-none transition focus:border-[#314C3B]"
              />
            </form>

            <div className="flex items-center gap-2.5">
              <NavLink
                to="/detect"
                className="hidden items-center gap-2 rounded-full border border-[#E3DFD5] bg-white px-3 py-1.5 text-xs font-medium text-[#20251F] hover:border-[#314C3B] sm:inline-flex"
              >
                <span className="h-2 w-2 rounded-full bg-[#314C3B]" />
                <span className="capitalize">Vibe: {activeMood}</span>
              </NavLink>

              <NavLink
                to="/docs"
                className="rounded-xl border border-[#E3DFD5] bg-white p-2 text-[#73856A] hover:text-[#20251F] lg:hidden"
                aria-label="Documentation"
              >
                <DocsIcon className="h-4 w-4" />
              </NavLink>

              <NavLink
                to="/profile"
                aria-label="Open profile"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E3DFD5] bg-[#314C3B] text-xs font-bold text-white"
              >
                {initials || <UserIcon className="h-4 w-4" />}
              </NavLink>
            </div>
          </div>
        </header>

        {/* Page Outlet — extra bottom padding ensures content never hides behind mobile nav or player */}
        <main
          className={`mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 ${
            song ? "pb-40 lg:pb-28" : "pb-24 lg:pb-12"
          }`}
        >
          <Outlet />
        </main>
      </div>

      {/* Persistent Audio Player */}
      <PlayerBar />

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-40 flex h-16 items-center justify-around border-t border-[#E3DFD5] bg-[#FAF8F3] px-2 lg:hidden"
      >
        {MOBILE_NAV.map((item) => {
          const IconComp = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-1 text-[12px] font-medium transition ${
                  isActive ? "text-[#314C3B] font-semibold" : "text-[#73856A]"
                }`
              }
            >
              <IconComp className="h-5 w-5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};

export default AppShell;
