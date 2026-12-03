import jwt from "jsonwebtoken";

/**
 * Generates a signed JWT for an authenticated SYORA user.
 *
 * @param {string} id - MongoDB ObjectId string of the user.
 * @param {string} username - User's display name stored inside the token payload.
 * @param {string} expiresIn - Token lifetime (e.g. "1d" or "30d" for Remember Me).
 * @returns {string} Signed JWT string.
 */
export const generateToken = (id, username, expiresIn = "1d") => {
  return jwt.sign({ id, username }, process.env.JWT_SECRET, {
    expiresIn,
  });
};
