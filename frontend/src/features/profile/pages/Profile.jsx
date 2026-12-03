import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "../../../services/apiClient";
import { updatePreferencesApi } from "../../../services/musicApi";
import useAuth from "../../auth/hooks/useAuth";

const GENRE_CHOICES = [
  "pop",
  "hiphop",
  "electronic",
  "classical",
  "jazz",
  "rock",
  "acoustic",
  "ambient",
];

const LANGUAGE_CHOICES = [
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
];

const STYLE_CHOICES = [
  "instrumental",
  "vocal",
  "acoustic",
  "lo-fi",
  "melodic",
  "cinematic",
];

/**
 * Inner keyed form component so initial form fields automatically reflect
 * loaded user & Personal Music DNA data without imperative useEffect state syncs.
 */
const ProfileForms = ({
  user,
  preferences,
  setPreferences,
  handleUpdateProfile,
}) => {
  const [name, setName] = useState(user?.name || "");
  const [listenerLabel, setListenerLabel] = useState(
    user?.listenerLabel || "Mindful Listener"
  );
  const [bio, setBio] = useState(user?.bio || "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [preferredLanguages, setPreferredLanguages] = useState(
    preferences?.preferredLanguages || ["en"]
  );
  const [favoriteGenres, setFavoriteGenres] = useState(
    preferences?.favoriteGenres || ["ambient", "acoustic"]
  );
  const [preferredStyles, setPreferredStyles] = useState(
    preferences?.preferredStyles || ["melodic"]
  );
  const [artistsInput, setArtistsInput] = useState(
    (preferences?.favoriteArtists || []).join(", ")
  );
  const [energyLevel, setEnergyLevel] = useState(
    preferences?.energyLevel ?? 50
  );
  const [savingDna, setSavingDna] = useState(false);

  const toggleItem = (list, setList, value) => {
    if (list.includes(value)) {
      setList(list.filter((item) => item !== value));
    } else {
      setList([...list, value]);
    }
  };

  const onSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await handleUpdateProfile({ name, listenerLabel, bio });
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not update profile."));
    } finally {
      setSavingProfile(false);
    }
  };

  const onSavePreferences = async (e) => {
    e.preventDefault();
    setSavingDna(true);
    try {
      const favoriteArtists = artistsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const saved = await updatePreferencesApi({
        preferredLanguages,
        favoriteGenres,
        preferredStyles,
        favoriteArtists,
        energyLevel,
        onboardingCompleted: true,
      });
      setPreferences(saved);
      toast.success("Personal Music DNA saved to MongoDB.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not save music preferences."));
    } finally {
      setSavingDna(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Account Details Form */}
      <form
        onSubmit={onSaveProfile}
        className="space-y-4 rounded-2xl border border-[#E3DFD5] bg-white p-6"
      >
        <h2 className="text-lg font-bold text-[#20251F]">Account Details</h2>

        <div>
          <label
            htmlFor="profile-name"
            className="mb-1.5 block text-xs font-semibold text-[#20251F]"
          >
            Display Name
          </label>
          <input
            id="profile-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-[#E3DFD5] bg-[#F7F5EF] px-4 py-2.5 text-sm text-[#20251F] outline-none focus:border-[#314C3B] focus:bg-white"
          />
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="mb-1.5 block text-xs font-semibold text-[#20251F]"
          >
            Email Address
          </label>
          <input
            id="profile-email"
            type="email"
            value={user?.email || ""}
            disabled
            className="w-full rounded-xl border border-[#E3DFD5] bg-[#EEEAE0]/70 px-4 py-2.5 text-sm text-[#73856A]"
          />
        </div>

        <div>
          <label
            htmlFor="profile-label"
            className="mb-1.5 block text-xs font-semibold text-[#20251F]"
          >
            Listener Tagline
          </label>
          <input
            id="profile-label"
            type="text"
            value={listenerLabel}
            onChange={(e) => setListenerLabel(e.target.value)}
            placeholder="e.g. Calm Listener"
            className="w-full rounded-xl border border-[#E3DFD5] bg-[#F7F5EF] px-4 py-2.5 text-sm text-[#20251F] outline-none focus:border-[#314C3B] focus:bg-white"
          />
        </div>

        <div>
          <label
            htmlFor="profile-bio"
            className="mb-1.5 block text-xs font-semibold text-[#20251F]"
          >
            Short Bio
          </label>
          <textarea
            id="profile-bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Notes on what music helps you focus, unwind, or recharge…"
            className="w-full rounded-xl border border-[#E3DFD5] bg-[#F7F5EF] px-4 py-2.5 text-sm text-[#20251F] outline-none focus:border-[#314C3B] focus:bg-white"
          />
        </div>

        <button
          type="submit"
          disabled={savingProfile}
          className="rounded-xl bg-[#314C3B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#24392C] disabled:opacity-60 cursor-pointer"
        >
          {savingProfile ? "Saving…" : "Save Profile"}
        </button>
      </form>

      {/* Personal Music DNA Form */}
      <form
        onSubmit={onSavePreferences}
        className="space-y-5 rounded-2xl border border-[#E3DFD5] bg-white p-6"
      >
        <div>
          <h2 className="text-lg font-bold text-[#20251F]">Personal Music DNA</h2>
          <p className="text-xs text-[#73856A]">
            Used directly in SYORA&apos;s rule-based scoring weights.
          </p>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold text-[#20251F]">
            Favourite Genres
          </p>
          <div className="flex flex-wrap gap-2">
            {GENRE_CHOICES.map((g) => {
              const active = favoriteGenres.includes(g);
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => toggleItem(favoriteGenres, setFavoriteGenres, g)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition cursor-pointer ${
                    active
                      ? "bg-[#314C3B] text-white"
                      : "border border-[#E3DFD5] bg-[#F7F5EF] text-[#20251F]"
                  }`}
                >
                  {g}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold text-[#20251F]">
            Preferred Languages
          </p>
          <div className="flex flex-wrap gap-2">
            {LANGUAGE_CHOICES.map((lang) => {
              const active = preferredLanguages.includes(lang.code);
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() =>
                    toggleItem(preferredLanguages, setPreferredLanguages, lang.code)
                  }
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[#314C3B] text-white"
                      : "border border-[#E3DFD5] bg-[#F7F5EF] text-[#20251F]"
                  }`}
                >
                  {lang.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold text-[#20251F]">
            Preferred Styles
          </p>
          <div className="flex flex-wrap gap-2">
            {STYLE_CHOICES.map((style) => {
              const active = preferredStyles.includes(style);
              return (
                <button
                  key={style}
                  type="button"
                  onClick={() =>
                    toggleItem(preferredStyles, setPreferredStyles, style)
                  }
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition cursor-pointer ${
                    active
                      ? "bg-[#C18B54] text-white"
                      : "border border-[#E3DFD5] bg-[#F7F5EF] text-[#20251F]"
                  }`}
                >
                  {style}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="dna-artists"
            className="mb-1.5 block text-xs font-semibold text-[#20251F]"
          >
            Favourite Artists (comma-separated)
          </label>
          <input
            id="dna-artists"
            type="text"
            value={artistsInput}
            onChange={(e) => setArtistsInput(e.target.value)}
            placeholder="e.g. The.madpix.project, Kiasmos"
            className="w-full rounded-xl border border-[#E3DFD5] bg-[#F7F5EF] px-4 py-2.5 text-sm text-[#20251F] outline-none focus:border-[#314C3B] focus:bg-white"
          />
        </div>

        <div>
          <div className="mb-1.5 flex justify-between text-xs font-semibold">
            <span>Preferred Baseline Energy</span>
            <span className="text-[#314C3B]">{energyLevel} / 100</span>
          </div>
          <input
            aria-label="Preferred baseline energy level"
            type="range"
            min="0"
            max="100"
            value={energyLevel}
            onChange={(e) => setEnergyLevel(Number(e.target.value))}
            style={{ "--range-progress": `${energyLevel}%` }}
            className="intensity-range h-2 w-full cursor-pointer appearance-none rounded-full"
          />
        </div>

        <button
          type="submit"
          disabled={savingDna}
          className="rounded-xl bg-[#314C3B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#24392C] disabled:opacity-60 cursor-pointer"
        >
          {savingDna ? "Saving…" : "Save Music DNA"}
        </button>
      </form>
    </div>
  );
};

/**
 * User Profile, Personal Music DNA, and Settings page (`/profile` & `/settings`).
 */
const Profile = () => {
  const navigate = useNavigate();
  const {
    user,
    preferences,
    setPreferences,
    handleUpdateProfile,
    handleLogout,
  } = useAuth();

  const onLogout = async () => {
    await handleLogout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#73856A] uppercase">
            Account &amp; Personal Music DNA
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#20251F]">
            Profile &amp; Preferences
          </h1>
          <p className="mt-1 text-sm text-[#73856A]">
            Customize your profile and tell SYORA which sounds to prioritize in recommendations.
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="rounded-xl border border-[#E3DFD5] bg-white px-4 py-2 text-xs font-semibold text-[#20251F] hover:bg-[#EEEAE0] cursor-pointer"
        >
          Log out of SYORA
        </button>
      </section>

      <ProfileForms
        key={`${user?.id || "anon"}-${preferences?.updatedAt || "init"}`}
        user={user}
        preferences={preferences}
        setPreferences={setPreferences}
        handleUpdateProfile={handleUpdateProfile}
      />

      <section className="rounded-2xl border border-[#E3DFD5] bg-white p-6">
        <h2 className="text-base font-bold text-[#20251F]">
          Privacy &amp; Catalogue Compliance
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#73856A]">
          Camera expression estimation runs locally in your browser using
          MediaPipe FaceLandmarker. SYORA does not upload or persist video
          frames. Music playback streams directly from Jamendo&apos;s permitted
          streaming URLs and stores only track ID references for your Favorites
          and Vibe Journal.
        </p>
      </section>
    </div>
  );
};

export default Profile;
