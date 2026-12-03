import { useEffect, useRef, useState } from "react";
import { FaceScanIcon } from "../../../components/Icons";
import {
  detectExpressionFrame,
  initFaceDetector,
  stopFaceDetector,
} from "../utils/utils";

/**
 * Camera preview & facial-expression estimator built around SYORA's
 * preserved MediaPipe FaceLandmarker implementation.
 *
 * States:
 * - `idle`: Prompts user with "Enable Camera" (no camera opened until clicked).
 * - `initializing`: Requests camera permission & loads MediaPipe WASM.
 * - `ready`: Live viewfinder with positioning guides & "Start Analysis" button.
 * - `error`: Clear recovery guidance for denied, unavailable, or multi-face errors.
 */
export default function FaceExpression({ onDetected, onSkipCamera }) {
  const videoRef = useRef(null);
  const landmarkerRef = useRef(null);
  const streamRef = useRef(null);

  const [cameraState, setCameraState] = useState("idle"); // idle | initializing | ready | error
  const [analyzing, setAnalyzing] = useState(false);
  const [statusNotice, setStatusNotice] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const currentVideo = videoRef.current;
    return () => {
      stopFaceDetector({
        videoEl: currentVideo,
        landmarker: landmarkerRef.current,
        stream: streamRef.current,
      });
      landmarkerRef.current = null;
      streamRef.current = null;
    };
  }, []);

  const handleEnableCamera = async () => {
    setErrorMessage("");
    setStatusNotice("");
    setCameraState("initializing");

    try {
      await initFaceDetector({ videoRef, landmarkerRef, streamRef });
      setCameraState("ready");
    } catch (error) {
      setCameraState("error");
      setErrorMessage(
        error.message || "Could not access camera. You can choose your mood manually instead."
      );
    }
  };

  const handleStopCamera = () => {
    stopFaceDetector({
      videoEl: videoRef.current,
      landmarker: landmarkerRef.current,
      stream: streamRef.current,
    });
    landmarkerRef.current = null;
    streamRef.current = null;
    setCameraState("idle");
    setStatusNotice("");
  };

  const handleStartAnalysis = () => {
    setErrorMessage("");
    setStatusNotice("");
    setAnalyzing(true);

    // Small delay gives the user clear processing feedback while sampling current frame
    setTimeout(() => {
      try {
        const result = detectExpressionFrame({ videoRef, landmarkerRef });
        if (result.status !== "ok") {
          setErrorMessage(result.error || "Analysis failed. Please try again.");
        } else {
          if (result.lowLight) {
            setStatusNotice(
              "Lighting looks a bit dim — feel free to confirm or adjust the estimated mood."
            );
          }
          onDetected?.(result.expression);
        }
      } catch {
        setErrorMessage("Expression analysis failed. Please retry or select your mood manually.");
      } finally {
        setAnalyzing(false);
      }
    }, 320);
  };

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-[#E3DFD5] bg-[#171C18] aspect-video w-full">
        <video
          ref={videoRef}
          className={`h-full w-full object-cover ${
            cameraState === "ready" ? "opacity-100" : "opacity-0"
          }`}
          playsInline
          muted
        />

        {/* Viewfinder Overlays when camera is live */}
        {cameraState === "ready" && (
          <>
            <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 rounded-full bg-[#171C18]/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
              <span className="h-2 w-2 rounded-full bg-[#73856A]" />
              Camera Ready
            </div>
            <div className="pointer-events-none absolute top-3 right-3 rounded-full bg-[#171C18]/75 px-3 py-1 text-[11px] font-medium text-white/80 backdrop-blur-xs">
              Local MediaPipe · No Frame Storage
            </div>

            {/* Amber corner viewfinder brackets & subtle center guide */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="relative h-48 w-48 sm:h-56 sm:w-56">
                <span className="absolute top-0 left-0 h-7 w-7 rounded-tl-xl border-t-2 border-l-2 border-[#C18B54]" />
                <span className="absolute top-0 right-0 h-7 w-7 rounded-tr-xl border-t-2 border-r-2 border-[#C18B54]" />
                <span className="absolute bottom-0 left-0 h-7 w-7 rounded-bl-xl border-b-2 border-l-2 border-[#C18B54]" />
                <span className="absolute right-0 bottom-0 h-7 w-7 rounded-br-xl border-r-2 border-b-2 border-[#C18B54]" />
                <div className="absolute inset-6 rounded-full border border-dashed border-[#C18B54]/60" />
              </div>
            </div>
          </>
        )}

        {/* Initial State Overlay */}
        {cameraState !== "ready" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#EEEAE0] p-6 text-center text-[#20251F]">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#314C3B]/10 text-[#314C3B]">
              <FaceScanIcon className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-[#20251F]">
              Let&apos;s discover your vibe.
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#73856A]">
              Allow camera access so SYORA can analyse your visible facial
              expression and help find suitable music.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleEnableCamera}
                disabled={cameraState === "initializing"}
                className="rounded-xl bg-[#314C3B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#24392C] disabled:opacity-60 cursor-pointer"
              >
                {cameraState === "initializing"
                  ? "Starting Camera…"
                  : "Enable Camera"}
              </button>
              <button
                type="button"
                onClick={onSkipCamera}
                className="rounded-xl border border-[#E3DFD5] bg-white px-4 py-2.5 text-sm font-semibold text-[#20251F] hover:bg-[#F7F5EF] cursor-pointer"
              >
                Continue Without Camera
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Camera Actions & Guidance */}
      {cameraState === "ready" && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleStartAnalysis}
              disabled={analyzing}
              className="rounded-xl bg-[#314C3B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#24392C] disabled:opacity-60 cursor-pointer"
            >
              {analyzing ? "Analysing Expression…" : "Start Analysis"}
            </button>
            <button
              type="button"
              onClick={handleStopCamera}
              className="rounded-xl border border-[#E3DFD5] bg-white px-4 py-2.5 text-sm font-semibold text-[#20251F] hover:bg-[#EEEAE0] cursor-pointer"
            >
              Turn Off Camera
            </button>
          </div>
          <span className="text-xs text-[#73856A]">
            Camera turns off automatically when you leave this page.
          </span>
        </div>
      )}

      {/* Guidance Cards */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E3DFD5] bg-white p-3.5">
          <p className="text-sm font-bold text-[#20251F]">Eye Level</p>
          <p className="mt-0.5 text-xs text-[#73856A]">
            Look naturally towards the camera frame.
          </p>
        </div>
        <div className="rounded-xl border border-[#E3DFD5] bg-white p-3.5">
          <p className="text-sm font-bold text-[#20251F]">Soft Light</p>
          <p className="mt-0.5 text-xs text-[#73856A]">
            Avoid harsh backlighting or dark rooms.
          </p>
        </div>
        <div className="rounded-xl border border-[#E3DFD5] bg-white p-3.5">
          <p className="text-sm font-bold text-[#20251F]">Unobstructed</p>
          <p className="mt-0.5 text-xs text-[#73856A]">
            Keep one face clearly visible in the center.
          </p>
        </div>
      </div>

      {statusNotice && (
        <div className="rounded-xl border border-[#C18B54]/40 bg-[#EEEAE0] px-4 py-2.5 text-xs text-[#20251F]">
          {statusNotice}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-[#C18B54]/50 bg-[#C18B54]/10 px-4 py-3 text-xs font-medium text-[#7a4b1e]"
        >
          {errorMessage}
        </div>
      )}
    </div>
  );
}
