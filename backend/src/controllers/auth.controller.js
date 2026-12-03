import { blacklistToken } from "../config/cache.js";
import authModel from "../models/auth.model.js";
import {
  loginService,
  registerService,
  requestPasswordResetService,
  updateProfileService,
} from "../services/auth.service.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

/**
 * Formats a Mongoose user document into a safe public object
 * so password hashes and internal tokens are never returned to React.
 */
const formatUserData = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  bio: user.bio || "",
  listenerLabel: user.listenerLabel || "Mindful Listener",
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const getCookieOptions = (rememberMe = false) => ({
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000,
});

export const registerController = asyncHandler(async (req, res) => {
  const { newUser, token } = await registerService(req.body);

  res.cookie("token", token, getCookieOptions(false));

  return res
    .status(201)
    .json(new ApiResponse("User registered successfully", formatUserData(newUser)));
});

export const loginController = asyncHandler(async (req, res) => {
  const { user, token, rememberMe } = await loginService(req.body);

  res.cookie("token", token, getCookieOptions(rememberMe));

  return res
    .status(200)
    .json(new ApiResponse("User logged in successfully", formatUserData(user)));
});

export const getMeController = asyncHandler(async (req, res) => {
  const user = await authModel.findById(req.user.id).select("-password");
  if (!user) {
    throw new ApiError("User account not found", 404);
  }

  return res
    .status(200)
    .json(new ApiResponse("User data retrieved successfully", formatUserData(user)));
});

export const updateProfileController = asyncHandler(async (req, res) => {
  const updatedUser = await updateProfileService(req.user.id, req.body);

  return res
    .status(200)
    .json(new ApiResponse("Profile updated successfully", formatUserData(updatedUser)));
});

export const forgotPasswordController = asyncHandler(async (req, res) => {
  const result = await requestPasswordResetService(req.body?.email);

  return res.status(200).json(new ApiResponse(result.message, result));
});

export const logoutController = asyncHandler(async (req, res) => {
  const token = req.cookies?.token;

  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  if (token) {
    await blacklistToken(token);
  }

  return res
    .status(200)
    .json(new ApiResponse("User logged out successfully", null));
});
