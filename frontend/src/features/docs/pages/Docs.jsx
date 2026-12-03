import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { DOC_SECTIONS, PIPELINE_STEPS } from "../data/docsContent";

/**
 * Product & Developer Documentation Website (`/docs`).
 * Inspired by clean technical documentation layouts:
 * - Left section navigation (collapsible on mobile)
 * - Breadcrumbs + Main reading column + Interactive 8-step workflow diagram
 * - Right-side "On This Page" quick anchor list
 * - Previous / Next section footer navigation
 */
const Docs = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [selectedStepIdx, setSelectedStepIdx] = useState(0);

  const hashId = location.hash.replace("#", "");
  const activeId =
    (hashId && DOC_SECTIONS.some((s) => s.id === hashId) ? hashId : null) ||
    selectedId ||
    DOC_SECTIONS[0].id;

  const currentIdx = Math.max(
    0,
    DOC_SECTIONS.findIndex((s) => s.id === activeId)
  );
  const currentSection = DOC_SECTIONS[currentIdx];
  const prevSection = currentIdx > 0 ? DOC_SECTIONS[currentIdx - 1] : null;
  const nextSection =
    currentIdx < DOC_SECTIONS.length - 1 ? DOC_SECTIONS[currentIdx + 1] : null;

  const selectSection = (id) => {
    setSelectedId(id);
    if (location.hash) {
      navigate("/docs", { replace: true });
    }
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-5">
      {/* Mobile Collapsible Docs Nav */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobileNavOpen((v) => !v)}
          className="flex w-full items-center justify-between rounded-xl border border-[#E3DFD5] bg-white px-4 py-3 text-sm font-semibold text-[#20251F] cursor-pointer"
        >
          <span>Docs Menu · {currentSection.title}</span>
          <span>{mobileNavOpen ? "Hide ▲" : "Browse ▼"}</span>
        </button>

        {mobileNavOpen && (
          <nav
            aria-label="Mobile documentation sections"
            className="mt-2 max-h-72 overflow-y-auto rounded-2xl border border-[#E3DFD5] bg-white p-2 space-y-1"
          >
            {DOC_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => selectSection(sec.id)}
                className={`block w-full rounded-lg px-3 py-2 text-left text-xs font-medium cursor-pointer ${
                  sec.id === activeId
                    ? "bg-[#314C3B] text-white font-semibold"
                    : "text-[#20251F]/80 hover:bg-[#EEEAE0]"
                }`}
              >
                {sec.title}
              </button>
            ))}
          </nav>
        )}
      </div>

      {/* 3-Column Documentation Grid */}
      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)_200px] lg:items-start">
        {/* Left Navigation */}
        <aside className="sticky top-20 hidden rounded-2xl border border-[#E3DFD5] bg-white p-3 lg:block">
          <div className="mb-3 flex items-center justify-between px-2">
            <span className="text-xs font-bold tracking-wider text-[#73856A] uppercase">
              Documentation
            </span>
            <span className="rounded-md bg-[#DCE7D7] px-2 py-0.5 text-xs font-bold text-[#314C3B]">
              v1.0
            </span>
          </div>

          <nav
            aria-label="Documentation sections"
            className="max-h-[70vh] space-y-0.5 overflow-y-auto pr-1"
          >
            {DOC_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => selectSection(sec.id)}
                className={`block w-full rounded-lg px-2.5 py-2 text-left text-sm transition cursor-pointer ${
                  sec.id === activeId
                    ? "bg-[#314C3B] font-semibold text-white"
                    : "text-[#20251F]/80 hover:bg-[#EEEAE0]"
                }`}
              >
                {sec.title}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Reading Article */}
        <article className="min-w-0 rounded-3xl border border-[#E3DFD5] bg-white p-6 sm:p-8">
          {/* Breadcrumbs */}
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-[#73856A]">
            <span>Docs</span>
            <span>/</span>
            <span>{currentSection.category}</span>
            <span>/</span>
            <span className="font-semibold text-[#20251F]">
              {currentSection.title}
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#20251F] sm:text-3xl">
            {currentSection.title}
          </h1>

          <p className="mt-3 text-base leading-relaxed text-[#20251F]/90">
            {currentSection.summary}
          </p>

          {currentSection.callout && (
            <div className="mt-5 rounded-2xl border border-[#C18B54]/40 bg-[#EEEAE0] p-4 text-sm leading-relaxed font-medium text-[#20251F]">
              {currentSection.callout}
            </div>
          )}

          {/* Interactive 8-Step Pipeline Diagram */}
          {(currentSection.showPipeline || currentSection.id === "introduction") && (
            <div className="mt-6 rounded-2xl border border-[#E3DFD5] bg-[#F7F5EF] p-5">
              <p className="text-xs font-bold tracking-wider text-[#73856A] uppercase">
                Complete SYORA Workflow
              </p>
              <h2 className="mt-1 text-lg font-bold text-[#20251F]">
                End-to-End Architecture Pipeline
              </h2>
              <p className="mt-1 text-sm text-[#73856A]">
                Select any stage below to inspect how SYORA moves from camera
                permission to Jamendo streaming playback.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {PIPELINE_STEPS.map((st, idx) => (
                  <button
                    key={st.step}
                    type="button"
                    onClick={() => setSelectedStepIdx(idx)}
                    className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                      selectedStepIdx === idx
                        ? "border-[#314C3B] bg-[#314C3B] text-white"
                        : "border-[#E3DFD5] bg-white text-[#20251F] hover:border-[#73856A]"
                    }`}
                  >
                    <span
                      className={`block text-xs font-bold uppercase ${
                        selectedStepIdx === idx ? "text-white/80" : "text-[#73856A]"
                      }`}
                    >
                      Step {st.step}
                    </span>
                    <span className="mt-1 block text-sm font-bold leading-snug">
                      {st.title}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-3 rounded-xl border border-[#E3DFD5] bg-white p-4">
                <p className="text-sm font-bold text-[#314C3B]">
                  {PIPELINE_STEPS[selectedStepIdx].step}.{" "}
                  {PIPELINE_STEPS[selectedStepIdx].title}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#20251F]/85">
                  {PIPELINE_STEPS[selectedStepIdx].detail}
                </p>
              </div>
            </div>
          )}

          {/* Key Details List */}
          {currentSection.bullets && (
            <ul className="mt-6 space-y-3 border-t border-[#E3DFD5] pt-5">
              {currentSection.bullets.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-base leading-relaxed text-[#20251F]/90"
                >
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#314C3B]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}

          {/* FAQ Accordion */}
          {currentSection.faqs && (
            <div className="mt-6 space-y-3 border-t border-[#E3DFD5] pt-5">
              {currentSection.faqs.map((faq) => (
                <details
                  key={faq.q}
                  className="rounded-xl border border-[#E3DFD5] bg-[#F7F5EF] p-4"
                >
                  <summary className="cursor-pointer text-base font-bold text-[#20251F]">
                    {faq.q}
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-[#73856A]">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          )}

          {/* Previous / Next Footer Navigation */}
          <div className="mt-8 grid gap-3 border-t border-[#E3DFD5] pt-6 sm:grid-cols-2">
            {prevSection ? (
              <button
                type="button"
                onClick={() => selectSection(prevSection.id)}
                className="rounded-xl border border-[#E3DFD5] bg-[#F7F5EF] p-3.5 text-left transition hover:border-[#314C3B] cursor-pointer"
              >
                <span className="block text-[11px] font-semibold text-[#73856A]">
                  ← Previous
                </span>
                <span className="mt-0.5 block text-xs font-bold text-[#20251F]">
                  {prevSection.title}
                </span>
              </button>
            ) : (
              <div />
            )}

            {nextSection && (
              <button
                type="button"
                onClick={() => selectSection(nextSection.id)}
                className="rounded-xl border border-[#E3DFD5] bg-[#F7F5EF] p-3.5 text-right transition hover:border-[#314C3B] cursor-pointer"
              >
                <span className="block text-[11px] font-semibold text-[#73856A]">
                  Next →
                </span>
                <span className="mt-0.5 block text-xs font-bold text-[#20251F]">
                  {nextSection.title}
                </span>
              </button>
            )}
          </div>
        </article>

        {/* Right Side: On This Page Quick Jump */}
        <aside className="sticky top-20 hidden rounded-2xl border border-[#E3DFD5] bg-white p-4 lg:block">
          <p className="text-xs font-bold tracking-wider text-[#73856A] uppercase">
            Quick Jump
          </p>
          <ul className="mt-3 space-y-2.5 text-sm">
            {[
              { id: "how-face-detection-works", label: "Face Detection Pipeline" },
              { id: "music-recommendation-system", label: "Scoring Weights" },
              { id: "moodshift", label: "MoodShift & Intensity" },
              { id: "jamendo-provider-and-attribution", label: "Jamendo Attribution" },
              { id: "privacy-and-camera-permissions", label: "Camera Privacy" },
              { id: "troubleshooting", label: "Troubleshooting" },
              { id: "faq", label: "FAQ" },
            ].map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => selectSection(item.id)}
                  className={`text-left transition cursor-pointer ${
                    activeId === item.id
                      ? "font-bold text-[#314C3B]"
                      : "text-[#73856A] hover:text-[#20251F]"
                  }`}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
};

export default Docs;
