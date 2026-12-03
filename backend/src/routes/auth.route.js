import express from "express";
import {
  forgotPasswordController,
  getMeController,
  loginController,
  logoutController,
  registerController,
  updateProfileController,
} from "../controllers/auth.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const authRouter = express.Router();

// Public authentication routes
authRouter.post("/register", registerController);
authRouter.post("/login", loginController);
authRouter.post("/forgot-password", forgotPasswordController);

// Protected user session & profile routes
authRouter.get("/get-me", authMiddleware, getMeController);
authRouter.patch("/profile", authMiddleware, updateProfileController);
authRouter.get("/logout", logoutController);
authRouter.post("/logout", logoutController);

export default authRouter;
