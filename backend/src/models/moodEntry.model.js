import mongoose from "mongoose";

/**
 * Stores each user-confirmed mood entry for Vibe Journal history.
 *
 * Important philosophy: `predictedExpression` (camera model estimate) and
 * `confirmedMood` (user's explicit choice) are stored separately so facial
 * estimates are never treated as objective emotional truth.
 */
const moodEntrySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Auths",
      required: true,
      index: true,
    },
    predictedExpression: {
      type: String,
      default: null,
      trim: true,
    },
    confirmedMood: {
      type: String,
      required: true,
      enum: ["happy", "sad", "calm", "neutral", "energetic", "surprised"],
      lowercase: true,
      trim: true,
    },
    source: {
      type: String,
      enum: ["camera", "manual", "mode"],
      default: "manual",
    },
    listeningMode: {
      type: String,
      default: "",
      trim: true,
    },
    shiftDirection: {
      type: String,
      enum: ["match", "energetic", "relaxed", "cheerful", "focused", ""],
      default: "match",
    },
    vibeIntensity: {
      type: Number,
      min: 0,
      max: 100,
      default: 50,
    },
  },
  {
    timestamps: true,
  }
);

moodEntrySchema.index({ userId: 1, createdAt: -1 });

const MoodEntry = mongoose.model("MoodEntries", moodEntrySchema);
export default MoodEntry;
