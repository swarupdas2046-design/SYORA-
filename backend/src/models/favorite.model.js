import mongoose from "mongoose";

/**
 * Stores a user's saved favorite Jamendo tracks using provider IDs.
 *
 * Compliance note: We never store downloaded MP3 files or long-lived
 * streaming URLs in MongoDB. Instead, track details and fresh stream URLs
 * are fetched from Jamendo using `providerTrackId` when rendering favorites.
 */
const favoriteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Auths",
      required: true,
      index: true,
    },
    provider: {
      type: String,
      enum: ["jamendo"],
      default: "jamendo",
    },
    providerTrackId: {
      type: String,
      required: true,
      trim: true,
    },
    // Lightweight artist reference so Favorite Artists can be listed reliably
    artistName: {
      type: String,
      default: "",
      trim: true,
    },
    moodTag: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate favorite entries for the same user + track
favoriteSchema.index(
  { userId: 1, provider: 1, providerTrackId: 1 },
  { unique: true }
);

const Favorite = mongoose.model("Favorites", favoriteSchema);
export default Favorite;
