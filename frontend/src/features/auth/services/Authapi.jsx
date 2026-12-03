import apiClient from "../../../services/apiClient";

/**
 * Registers a new SYORA account and receives an HttpOnly session cookie.
 */
export const registerApi = async (userdata) => {
  const response = await apiClient.post("/auth/register", userdata);
  return response.data;
};

/**
 * Logs in an existing user and optionally requests a 30-day session cookie.
 */
export const loginApi = async (userdata) => {
  const response = await apiClient.post("/auth/login", userdata);
  return response.data;
};

/**
 * Clears the HttpOnly session cookie and blacklists the active JWT.
 */
export const logoutApi = async () => {
  const response = await apiClient.post("/auth/logout");
  return response.data;
};

/**
 * Retrieves the currently authenticated user profile from `/api/auth/get-me`.
 */
export const getMeApi = async () => {
  const response = await apiClient.get("/auth/get-me");
  return response.data;
};

/**
 * Updates editable profile details (`name`, `bio`, `listenerLabel`).
 */
export const updateProfileApi = async (updates) => {
  const response = await apiClient.patch("/auth/profile", updates);
  return response.data;
};

/**
 * Submits a password recovery request to the backend.
 */
export const forgotPasswordApi = async (email) => {
  const response = await apiClient.post("/auth/forgot-password", { email });
  return response.data;
};
