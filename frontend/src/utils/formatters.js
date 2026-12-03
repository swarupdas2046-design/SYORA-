/**
 * Formats a duration in seconds into `m:ss` display format.
 *
 * @param {number} seconds - Track duration in seconds.
 * @returns {string}
 */
export const formatDuration = (seconds) => {
  const num = Number(seconds);
  if (!Number.isFinite(num) || num <= 0) return "0:00";
  const mins = Math.floor(num / 60);
  const secs = Math.floor(num % 60)
    .toString()
    .padStart(2, "0");
  return `${mins}:${secs}`;
};
