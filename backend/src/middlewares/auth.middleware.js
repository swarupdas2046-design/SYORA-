import jwt from "jsonwebtoken";
import ApiError from "../utils/apiError.js";
import { isTokenBlacklisted } from "../config/cache.js";

/**
 * Protects private API endpoints by verifying the HttpOnly JWT cookie
 * and checking that the token has not been invalidated via logout.
 */
const authMiddleware = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) {
      throw new ApiError("Authentication required. Please log in.", 401);
    }

    const blacklisted = await isTokenBlacklisted(token);
    if (blacklisted) {
      throw new ApiError("Session expired. Please log in again.", 401);
    }

    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    if (error instanceof ApiError) {
      return next(error);
    }
    // Convert JWT verification errors into clear 401 responses without leaking details
    return next(new ApiError("Invalid or expired session. Please log in again.", 401));
  }
};

export default authMiddleware;
