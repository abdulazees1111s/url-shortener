const express = require("express");
const { nanoid } = require("nanoid");
const Url = require("../models/Url");

const router = express.Router();

// Create short URL
router.post("/shorten", async (req, res) => {
  const { longUrl } = req.body;
  const shortCode = nanoid(6);

  const url = new Url({ longUrl, shortCode });
  await url.save();

  res.json({ shortUrl: `http://localhost:5000/${shortCode}` });
});

// Redirect
router.get("/:code", async (req, res) => {
  const url = await Url.findOne({ shortCode: req.params.code });

  if (!url) return res.status(404).send("URL not found");

  url.clicks++;
  
  await url.save();

  res.redirect(url.longUrl);
});

module.exports = router;
