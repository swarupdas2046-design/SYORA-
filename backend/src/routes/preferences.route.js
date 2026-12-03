import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
  getPreferencesController,
  updatePreferencesController,
} from "../controllers/userData.controller.js";

const preferencesRouter = express.Router();

preferencesRouter.use(authMiddleware);
preferencesRouter.get("/", getPreferencesController);
preferencesRouter.put("/", updatePreferencesController);

export default preferencesRouter;
