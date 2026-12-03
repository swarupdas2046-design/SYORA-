import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
  getFeedbackSummaryController,
  recordFeedbackController,
} from "../controllers/userData.controller.js";

const feedbackRouter = express.Router();

feedbackRouter.use(authMiddleware);
feedbackRouter.get("/", getFeedbackSummaryController);
feedbackRouter.post("/", recordFeedbackController);

export default feedbackRouter;
