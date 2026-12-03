import mongoose from "mongoose";

/**
 * Represents a listening session used by Vibe Journal and Session Recap.
 * Records only track attribution references and playback duration — never
 * audio files or temporary streaming URLs.
 */
const playedTrackRefSchema = new mongoose.Schema(
  {
    providerTrackId: { type: String, required: true },
    title: { type: String, required: true },
    artist: { type: String, default: "Unknown Artist" },
    artworkUrl: { type: String, default: "" },
    genreTags: { type: [String], default: [] },
    moodTag: { type: String, default: "" },
    durationSeconds: { type: Number, default: 0 },
    providerTrackUrl: { type: String, default: "" },
    licenseUrl: { type: String, default: "" },
    playedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const listeningSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Auths",
      required: true,
      index: true,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    endedAt: {
      type: Date,
      default: null,
    },
    durationSeconds: {
      type: Number,
      min: 0,
      default: 0,
    },
    confirmedMood: {
      type: String,
      default: "calm",
      trim: true,
    },
    listeningMode: {
      type: String,
      default: "",
      trim: true,
    },
    tracksLikedCount: {
      type: Number,
      min: 0,
      default: 0,
    },
    tracksPlayed: {
      type: [playedTrackRefSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

listeningSessionSchema.index({ userId: 1, startedAt: -1 });

const ListeningSession = mongoose.model(
  "ListeningSessions",
  listeningSessionSchema
);
export default ListeningSession;
