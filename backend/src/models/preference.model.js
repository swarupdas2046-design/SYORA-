import mongoose from "mongoose";

/**
 * Stores each user's Personal Music DNA preferences.
 * Kept in its own collection so preference updates stay fast and cleanly
 * separated from authentication credentials.
 */
const userPreferenceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Auths",
      required: true,
      unique: true,
      index: true,
    },
    preferredLanguages: {
      type: [String],
      default: ["en"],
    },
    favoriteGenres: {
      type: [String],
      default: ["ambient", "acoustic"],
    },
    favoriteArtists: {
      type: [String],
      default: [],
    },
    preferredStyles: {
      type: [String],
      default: ["melodic", "warm"],
    },
    // 0-100 baseline Vibe Intensity preference (Relaxed -> Balanced -> Energetic)
    energyLevel: {
      type: Number,
      min: 0,
      max: 100,
      default: 50,
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const UserPreference = mongoose.model("UserPreferences", userPreferenceSchema);
export default UserPreference;
