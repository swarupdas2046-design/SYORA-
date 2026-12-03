import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
  getGenresController,
  getPlaylistsController,
  getRecommendationsController,
  getSurpriseTrackController,
  getTrackByIdController,
  getTracksBatchController,
  getTrendingMusicController,
  searchMusicController,
} from "../controllers/music.controller.js";

const musicRouter = express.Router();

// All music discovery endpoints require an authenticated SYORA session
musicRouter.use(authMiddleware);

musicRouter.get("/search", searchMusicController);
musicRouter.get("/recommendations", getRecommendationsController);
musicRouter.get("/trending", getTrendingMusicController);
musicRouter.get("/genres", getGenresController);
musicRouter.get("/playlists", getPlaylistsController);
musicRouter.get("/surprise", getSurpriseTrackController);
musicRouter.get("/tracks/:id", getTrackByIdController);
musicRouter.post("/tracks/batch", getTracksBatchController);

export default musicRouter;
