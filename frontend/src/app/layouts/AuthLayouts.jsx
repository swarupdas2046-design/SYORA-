import { Outlet } from "react-router";
import SyoraLogo from "../../components/SyoraLogo";

/**
 * Split-screen editorial layout shared across Login, Register, and Forgot Password.
 * Left panel showcases SYORA's brand identity and warm headphone photography;
 * right panel renders the active authentication form on Warm Ivory (#F7F5EF).
 */
const AuthLayouts = () => {
  return (
    <div className="grid min-h-screen w-full bg-[#F7F5EF] text-[#20251F] lg:grid-cols-2">
      {/* Left Editorial Photography Column */}
      <div className="relative hidden min-h-[640px] flex-col justify-between overflow-hidden bg-[#171C18] p-10 text-white lg:flex">
        <img
          src="/images/login-hero.jpg"
          alt="Listener enjoying music with warm sunlight and headphones"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#171C18]/90 via-[#171C18]/30 to-[#171C18]/45" />

        <div className="relative z-10 flex items-center justify-between">
          <SyoraLogo variant="light" />
          <span className="text-[11px] font-semibold tracking-[0.2em] text-white/75 uppercase">
            01 / Emotional Audio
          </span>
        </div>

        <div className="relative z-10 max-w-md space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#171C18]/50 px-3.5 py-1 text-[11px] font-semibold tracking-[0.14em] text-white uppercase backdrop-blur-xs">
            <span className="h-2 w-2 rounded-full bg-[#C18B54]" />
            Perceptive Curation
          </span>

          <h1 className="text-4xl leading-tight font-bold tracking-tight text-white xl:text-5xl">
            Feel Your Mood.
            <br />
            Find Your Music.
          </h1>

          <p className="text-sm leading-relaxed text-white/85">
            SYORA pairs real-time facial-expression estimates with your own mood
            confirmation and Jamendo discovery to build soundscapes that fit your
            moment.
          </p>

          <div className="flex items-center gap-3 border-t border-white/15 pt-4 text-xs text-white/75">
            <span>Expression-Aware</span>
            <span>/</span>
            <span>User-Confirmed Mood</span>
            <span>/</span>
            <span>Jamendo Streaming</span>
          </div>
        </div>
      </div>

      {/* Right Authentication Form Column */}
      <div className="flex min-h-screen flex-col justify-between bg-[#F7F5EF] px-6 py-8 sm:px-12 lg:px-16">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <SyoraLogo showTagline />
          </div>
          <span className="hidden text-xs text-[#73856A] lg:inline-block">
            AI-Powered Emotion-Aware Music Discovery
          </span>
          <span className="text-xs font-medium text-[#73856A]">
            SYORA 1.0
          </span>
        </div>

        <div className="mx-auto w-full max-w-md py-8">
          <Outlet />
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#73856A]">
          <span>© {new Date().getFullYear()} SYORA Audio</span>
          <span>Non-commercial portfolio platform · Powered by Jamendo API</span>
        </footer>
      </div>
    </div>
  );
};

export default AuthLayouts;
