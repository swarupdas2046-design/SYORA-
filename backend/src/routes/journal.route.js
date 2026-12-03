import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
  endListeningSessionController,
  getVibeJournalController,
  logMoodEntryController,
  recordTrackPlayController,
} from "../controllers/userData.controller.js";

const journalRouter = express.Router();

journalRouter.use(authMiddleware);
journalRouter.get("/", getVibeJournalController);
journalRouter.post("/mood", logMoodEntryController);
journalRouter.post("/sessions/play", recordTrackPlayController);
journalRouter.post("/sessions/end", endListeningSessionController);

export default journalRouter;
