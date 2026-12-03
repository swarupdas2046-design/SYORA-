import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
  addFavoriteController,
  getFavoritesController,
  removeFavoriteController,
} from "../controllers/userData.controller.js";

const favoritesRouter = express.Router();

favoritesRouter.use(authMiddleware);
favoritesRouter.get("/", getFavoritesController);
favoritesRouter.post("/", addFavoriteController);
favoritesRouter.delete("/:trackId", removeFavoriteController);

export default favoritesRouter;
