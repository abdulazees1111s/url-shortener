/* eslint-disable no-unused-vars */

function notFoundHandler(req, res, next) {
  res.status(404).json({ error: "Route not found" });
}

// Express recognizes error-handling middleware by its four-argument arity,
// so all four parameters must stay even though `next` is unused.
function errorHandler(err, req, res, next) {
  console.error("[error]", err);

  if (err.name === "ValidationError") {
    return res.status(400).json({ error: "Validation failed", details: err.message });
  }

  if (err.code === 11000) {
    return res.status(409).json({ error: "A resource with that value already exists" });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ error: "Invalid identifier" });
  }

  const status = err.status || 500;
  return res.status(status).json({ error: err.message || "Internal server error" });
}

module.exports = { notFoundHandler, errorHandler };
