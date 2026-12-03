import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";

/**
 * Initializes MediaPipe FaceLandmarker in browser memory and opens the
 * user's webcam stream ONLY when explicitly triggered by the user.
 *
 * Privacy guarantee: Video frames are processed locally inside the browser
 * and are never uploaded or saved by SYORA.
 *
 * @returns {Promise<{landmarker: FaceLandmarker, stream: MediaStream}>}
 */
export const initFaceDetector = async ({ videoRef, landmarkerRef, streamRef }) => {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    const err = new Error("Your browser does not support camera access.");
    err.code = "CAMERA_UNSUPPORTED";
    throw err;
  }

  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 540 } },
    });
  } catch (mediaError) {
    if (
      mediaError.name === "NotAllowedError" ||
      mediaError.name === "PermissionDeniedError"
    ) {
      const err = new Error(
        "Camera permission was denied. Please allow camera access in your browser settings or select your mood manually."
      );
      err.code = "CAMERA_DENIED";
      throw err;
    }
    const err = new Error(
      "No camera device is available or another application is currently using it."
    );
    err.code = "CAMERA_UNAVAILABLE";
    throw err;
  }

  streamRef.current = stream;

  if (videoRef.current) {
    videoRef.current.srcObject = stream;
    await videoRef.current.play();
  }

  // Initialize MediaPipe FaceLandmarker with numFaces: 2 so we can detect
  // both single-face expressions and multi-face ambiguity cleanly
  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
  );

  const landmarker = await FaceLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath:
        "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task",
    },
    outputFaceBlendshapes: true,
    runningMode: "VIDEO",
    numFaces: 2,
  });

  landmarkerRef.current = landmarker;
  return { landmarker, stream };
};

/**
 * Estimates average frame luminance to warn users when lighting is too dim
 * for reliable facial landmark estimation.
 */
const checkLowLighting = (videoEl) => {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 24;
    canvas.height = 18;
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;
    ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let totalLuminance = 0;
    for (let i = 0; i < data.length; i += 4) {
      totalLuminance += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    }
    const avg = totalLuminance / (data.length / 4);
    return avg < 36;
  } catch {
    return false;
  }
};

/**
 * Runs SYORA's preserved MediaPipe blendshape expression estimator on the
 * live video frame and returns a structured result with explicit status flags.
 *
 * Preserves existing thresholds for `happy`, `surprised`, `sad`, and `neutral`.
 */
export const detectExpressionFrame = ({ videoRef, landmarkerRef }) => {
  const video = videoRef.current;
  const landmarker = landmarkerRef.current;

  if (!landmarker || !video || video.readyState < 2) {
    return { status: "not_ready", error: "Camera preview is not ready yet." };
  }

  const lowLight = checkLowLighting(video);
  const results = landmarker.detectForVideo(video, performance.now());
  const detectedFaces = results?.faceBlendshapes || [];

  if (detectedFaces.length === 0) {
    return {
      status: "no_face",
      lowLight,
      error: lowLight
        ? "No face detected and lighting appears very dim. Move to brighter light and center your face."
        : "No face detected. Position your face clearly inside the frame and try again.",
    };
  }

  if (detectedFaces.length > 1) {
    return {
      status: "multiple_faces",
      lowLight,
      error:
        "Multiple faces detected in the frame. Please ensure only one person is visible for analysis.",
    };
  }

  const blendshapes = detectedFaces[0].categories || [];
  const getScore = (name) =>
    blendshapes.find((b) => b.categoryName === name)?.score || 0;

  const smileLeft = getScore("mouthSmileLeft");
  const smileRight = getScore("mouthSmileRight");
  const jawOpen = getScore("jawOpen");
  const browUp = getScore("browInnerUp");
  const frownLeft = getScore("mouthFrownLeft");
  const frownRight = getScore("mouthFrownRight");

  let expression = "neutral";
  if (smileLeft > 0.5 && smileRight > 0.5) {
    expression = "happy";
  } else if (jawOpen > 0.2 && browUp > 0.2) {
    expression = "surprised";
  } else if (frownLeft > 0.0001 && frownRight > 0.0001) {
    expression = "sad";
  }

  return {
    status: "ok",
    expression,
    lowLight,
  };
};

/**
 * Stops all active webcam MediaStream tracks and closes the MediaPipe landmarker.
 */
export const stopFaceDetector = ({ videoEl, landmarker, stream }) => {
  try {
    if (landmarker) {
      landmarker.close();
    }
  } catch {
    // Ignore close errors if already disposed
  }

  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
  }

  if (videoEl?.srcObject) {
    videoEl.srcObject.getTracks().forEach((track) => track.stop());
    videoEl.srcObject = null;
  }
};
