import { useEffect, useRef, useState } from "react";
import { init, detect } from "../utils/utils";

export default function FaceExpression({ onClick = () => {} } = {}) {
  const videoRef = useRef(null);
  const landmarkerRef = useRef(null);
  const animationRef = useRef(null);
  const streamRef = useRef(null);

  const [expression, setExpression] = useState("Detecting...");

  useEffect(() => {
    init({ videoRef, landmarkerRef, streamRef });

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }

      if (landmarkerRef.current) {
        landmarkerRef.current.close();
      }

      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  async function handleClick() {
    const detectedExpression = detect({ landmarkerRef, videoRef, setExpression });
    if (detectedExpression) {
      onClick(detectedExpression);
    }
  }

  return (
    <div className="text-center">
      <video
        ref={videoRef}
        className="mx-auto aspect-video w-full max-w-[600px] rounded-xl bg-black/30 object-cover"
        playsInline
      />
      <h2 className="my-4 text-sm font-medium capitalize text-white/70">{expression}</h2>
      <button
        className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#17131d] transition hover:bg-violet-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-300 disabled:cursor-not-allowed disabled:opacity-60"
        onClick={handleClick}
        type="button"
      >
        Detect expression
      </button>
    </div>
  );
}
