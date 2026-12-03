import crypto from "crypto";
import authModel from "../models/auth.model.js";
import UserPreference from "../models/preference.model.js";
import ApiError from "../utils/apiError.js";
import { generateToken } from "../utils/token.js";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Registers a new SYORA account, initializes default Personal Music DNA
 * preferences, and returns a signed JWT session token.
 *
 * @param {Object} payload - Registration details (`name`, `email`, `password`).
 * @returns {Promise<{newUser: Object, token: string}>}
 */
export const registerService = async ({ name, email, password }) => {
  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!cleanName || !cleanEmail || !password) {
    throw new ApiError("Please provide your name, email, and password.", 400);
  }

  if (cleanName.length < 2) {
    throw new ApiError("Full name must be at least 2 characters.", 400);
  }

  if (!emailRegex.test(cleanEmail)) {
    throw new ApiError("Please provide a valid email address.", 400);
  }

  if (password.length < 6) {
    throw new ApiError("Password must be at least 6 characters.", 400);
  }

  const existingEmail = await authModel.findOne({ email: cleanEmail });
  if (existingEmail) {
    throw new ApiError("An account with this email already exists.", 409);
  }

  // Handle legacy unique index on `name` gracefully if present in MongoDB
  const existingName = await authModel.findOne({ name: cleanName });
  if (existingName) {
    throw new ApiError("This display name is already taken. Please choose another.", 409);
  }

  const newUser = await authModel.create({
    name: cleanName,
    email: cleanEmail,
    password,
  });

  // Ensure every new user starts with a clean Personal Music DNA document
  await UserPreference.updateOne(
    { userId: newUser._id },
    { $setOnInsert: { userId: newUser._id } },
    { upsert: true }
  );

  const token = generateToken(newUser._id.toString(), newUser.name, "1d");
  return { newUser, token };
};

/**
 * Authenticates an existing SYORA user by email (or legacy username) and password.
 * Supports `rememberMe` to issue a 30-day session token instead of 1 day.
 *
 * @param {Object} payload - Login credentials (`email`, `password`, `rememberMe`).
 * @returns {Promise<{user: Object, token: string, rememberMe: boolean}>}
 */
export const loginService = async ({ email, password, name, rememberMe = false }) => {
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const cleanName = typeof name === "string" ? name.trim() : "";

  if ((!cleanEmail && !cleanName) || !password) {
    throw new ApiError("Please enter both email and password.", 400);
  }

  if (cleanEmail && !emailRegex.test(cleanEmail)) {
    throw new ApiError("Please provide a valid email address.", 400);
  }

  if (password.length < 6) {
    throw new ApiError("Password must be at least 6 characters.", 400);
  }

  const query = cleanEmail
    ? { email: cleanEmail }
    : { name: cleanName };

  const user = await authModel.findOne(query);
  if (!user || !user.comparePassword(password)) {
    throw new ApiError("Invalid email or password.", 401);
  }

  const expiresIn = rememberMe ? "30d" : "1d";
  const token = generateToken(user._id.toString(), user.name, expiresIn);

  return { user, token, rememberMe: Boolean(rememberMe) };
};

/**
 * Updates editable profile details for the authenticated user.
 *
 * @param {string} userId - Authenticated user's MongoDB ID.
 * @param {Object} updates - Allowed profile fields (`name`, `bio`, `listenerLabel`).
 * @returns {Promise<Object>} Updated user document without password.
 */
export const updateProfileService = async (userId, { name, bio, listenerLabel }) => {
  const user = await authModel.findById(userId);
  if (!user) {
    throw new ApiError("User account not found.", 404);
  }

  if (typeof name === "string") {
    const cleanName = name.trim();
    if (cleanName.length < 2) {
      throw new ApiError("Display name must be at least 2 characters.", 400);
    }
    if (cleanName !== user.name) {
      const collision = await authModel.findOne({ name: cleanName, _id: { $ne: userId } });
      if (collision) {
        throw new ApiError("That display name is already in use.", 409);
      }
      user.name = cleanName;
    }
  }

  if (typeof bio === "string") {
    user.bio = bio.trim().slice(0, 240);
  }

  if (typeof listenerLabel === "string" && listenerLabel.trim()) {
    user.listenerLabel = listenerLabel.trim().slice(0, 60);
  }

  await user.save();
  return user;
};

/**
 * Checks whether outbound email delivery is configured and, when configured,
 * prepares a hashed one-time password reset token.
 *
 * Honesty rule: If SMTP credentials are not configured in `.env`, we report
 * that email delivery is unavailable instead of faking a sent email.
 *
 * @param {string} email - Account email requesting recovery.
 * @returns {Promise<{emailConfigured: boolean, message: string}>}
 */
export const requestPasswordResetService = async (email) => {
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (!cleanEmail || !emailRegex.test(cleanEmail)) {
    throw new ApiError("Please enter a valid email address.", 400);
  }

  const emailConfigured = Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  );

  if (!emailConfigured) {
    return {
      emailConfigured: false,
      message:
        "Password reset emails are not active yet because an SMTP email service is not configured on the backend server. Please configure SMTP_HOST, SMTP_USER, and SMTP_PASS in backend/.env to enable email delivery.",
    };
  }

  const user = await authModel.findOne({ email: cleanEmail });
  if (user) {
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    user.resetPasswordTokenHash = tokenHash;
    user.resetPasswordExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
  }

  return {
    emailConfigured: true,
    message:
      "If an account exists for this email, password recovery instructions have been prepared.",
  };
};
