import mongoose from "mongoose";

/**
 * Records explicit user track feedback (`like`, `dislike`, or `skip`).
 *
 * Product rule: A `skip` is tracked purely as neutral playback telemetry and
 * is never treated as a `dislike` inside the recommendation engine.
 */
const feedbackSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Auths",
      required: true,
      index: true,
    },
    provider: {
      type: String,
      default: "jamendo",
    },
    providerTrackId: {
      type: String,
      required: true,
      trim: true,
    },
    action: {
      type: String,
      enum: ["like", "dislike", "skip"],
      required: true,
    },
    moodContext: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

feedbackSchema.index({ userId: 1, providerTrackId: 1, createdAt: -1 });

const UserFeedback = mongoose.model("UserFeedback", feedbackSchema);
export default UserFeedback;
