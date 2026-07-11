const Link = require("../models/Link");
const Click = require("../models/Click");
const { parseRequestMeta } = require("../utils/requestMeta");

// GET /:code
async function redirectToOriginal(req, res, next) {
  try {
    const { code } = req.params;
    const link = await Link.findOne({ shortCode: code, isDeleted: false });

    if (!link) {
      return res.status(404).json({ error: "Short link not found" });
    }

    if (!link.isActive) {
      return res.status(410).json({ error: "This link has been disabled" });
    }

    if (link.isExpired()) {
      return res.status(410).json({ error: "This link has expired" });
    }

    // Increment the click count and log the visit. These are independent
    // of the redirect itself, so we don't await them before responding —
    // that would add latency to every redirect for no user-facing benefit.
    const meta = parseRequestMeta(req);
    Link.updateOne({ _id: link._id }, { $inc: { clicks: 1 } }).catch((err) =>
      console.error("[redirect] failed to increment click count:", err.message)
    );
    Click.create({ link: link._id, ...meta }).catch((err) =>
      console.error("[redirect] failed to log click analytics:", err.message)
    );

    return res.redirect(302, link.originalUrl);
  } catch (err) {
    return next(err);
  }
}

module.exports = { redirectToOriginal };
