const mongoose = require("mongoose");

const linkSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      default: "",
      maxlength: 200,
    },
    originalUrl: {
      type: String,
      required: [true, "originalUrl is required"],
      trim: true,
    },
    shortCode: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    isCustomAlias: {
      type: Boolean,
      default: false,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    clicks: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

linkSchema.index({ title: "text", originalUrl: "text" });

// A link is usable if it hasn't been soft-deleted, is marked active,
// and (if it has an expiry) that expiry is still in the future.
linkSchema.methods.isUsable = function isUsable() {
  if (this.isDeleted || !this.isActive) return false;
  if (this.expiresAt && this.expiresAt.getTime() < Date.now()) return false;
  return true;
};

linkSchema.methods.isExpired = function isExpired() {
  return Boolean(this.expiresAt && this.expiresAt.getTime() < Date.now());
};

module.exports = mongoose.model("Link", linkSchema);
