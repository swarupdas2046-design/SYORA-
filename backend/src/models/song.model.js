import mongoose from "mongoose";

const songSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
    },
    posterUrl: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
      
    },
    mood: {
      type: String,
      values: ["happy", "sad", "surprised", "neutral"],
      required: [true, "Mood is required"],
    },
  },
  {
    timestamps: true,
  },
);

const songModel = mongoose.model("songs", songSchema);

export default songModel;
