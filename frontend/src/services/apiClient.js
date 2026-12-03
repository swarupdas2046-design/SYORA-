import axios from "axios";

/**
 * Shared Axios instance configured to communicate with the SYORA Express backend.
 * Always sends HttpOnly session cookies (`withCredentials: true`) so protected APIs
 * work without exposing auth tokens in JavaScript localStorage.
 */
const apiClient = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.PROD ? "/api" : "http://localhost:3000/api"),
  withCredentials: true,
  timeout: 15000,
});

/**
 * Extracts a clean, user-friendly error message from an Axios failure.
 *
 * @param {unknown} error - Caught Axios or runtime error.
 * @param {string} fallback - Default message when no server message exists.
 * @returns {string}
 */
export const getApiErrorMessage = (error, fallback = "Something went wrong. Please try again.") => {
  return (
    error?.response?.data?.error ||
    error?.response?.data?.message ||
    error?.message ||
    fallback
  );
};

export default apiClient;
