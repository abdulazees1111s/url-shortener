const mongoose = require("mongoose");

const clickSchema = new mongoose.Schema({
  link: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Link",
    required: true,
    index: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  browser: {
    type: String,
    default: "Unknown",
  },
  os: {
    type: String,
    default: "Unknown",
  },
  device: {
    type: String,
    default: "desktop",
  },
  country: {
    type: String,
    default: "Unknown",
  },
  referrer: {
    type: String,
    default: "Direct",
  },
});

clickSchema.index({ link: 1, timestamp: -1 });

module.exports = mongoose.model("Click", clickSchema);
