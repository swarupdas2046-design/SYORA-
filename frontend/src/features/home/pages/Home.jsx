import { useState } from "react";
import FaceExpression from "../../Expression/components/FaceExpression";
import UseSong from "../hooks/UseSong";

const Home = () => {
  const { handleGetSong, loading } = UseSong();
  const [error, setError] = useState("");

  const handleExpression = async (mood) => {
    setError("");
    try {
      await handleGetSong({ mood });
    } catch {
      setError("Couldn’t find a track for this mood. Please try again.");
    }
  };

  return (
    <section className="w-full max-w-3xl rounded-3xl border border-white/10 bg-white/[0.04] p-5 text-white sm:p-7">
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-violet-300">
          Tune into your mood
        </p>
        <h2 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
          Find your sound
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-white/55">
          Let the camera read your expression, then choose a track that fits the moment.
        </p>
      </div>
      <FaceExpression
        onClick={handleExpression}
      />
      {loading && (
        <p aria-live="polite" className="mt-4 text-sm text-violet-200">
          Finding your next track…
        </p>
      )}
      {error && (
        <p aria-live="polite" className="mt-4 text-sm text-rose-300">
          {error}
        </p>
      )}
    </section>
  );
};

export default Home;
