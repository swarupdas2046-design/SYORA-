import mongoose from "mongoose";
import bcrypt from "bcrypt";

/**
 * Core user account schema stored in the existing `Auths` collection.
 * Preserves existing user documents while adding optional profile and
 * password-recovery fields needed by SYORA 1.0.
 */
const authSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide a name"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Please provide an email"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Please provide a password"],
    },
    bio: {
      type: String,
      default: "",
      maxlength: 240,
      trim: true,
    },
    listenerLabel: {
      type: String,
      default: "Mindful Listener",
      maxlength: 60,
      trim: true,
    },
    // Hashed one-time token used for password reset verification
    resetPasswordTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    resetPasswordExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

// Hash the password whenever a new user is created or the password changes
authSchema.pre("save", function () {
  if (!this.isModified("password")) {
    return;
  }
  this.password = bcrypt.hashSync(this.password, 10);
});

/**
 * Compares a plaintext login password against the stored bcrypt hash.
 *
 * @param {string} password - Plaintext password entered by the user.
 * @returns {boolean} True if the password matches.
 */
authSchema.methods.comparePassword = function (password) {
  return bcrypt.compareSync(password, this.password);
};

const authModel = mongoose.model("Auths", authSchema);
export default authModel;
