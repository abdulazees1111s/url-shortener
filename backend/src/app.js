const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const linksRoutes = require("./routes/links.routes");
const redirectRoutes = require("./routes/redirect.routes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: "100kb" }));

  // Generous global limiter; the redirect path is the hot path and gets
  // its own, looser limit since it's hit by end users, not just the dashboard.
  const apiLimiter = rateLimit({ windowMs: 60 * 1000, max: 300 });
  const redirectLimiter = rateLimit({ windowMs: 60 * 1000, max: 1000 });

  app.get("/health", (req, res) => res.json({ status: "ok" }));

  app.use("/api/links", apiLimiter, linksRoutes);
  app.use("/", redirectLimiter, redirectRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
