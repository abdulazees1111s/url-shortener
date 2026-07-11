const validator = require("validator");
const { isReservedAlias } = require("../utils/shortCode");

const ALIAS_PATTERN = /^[a-zA-Z0-9_-]{3,30}$/;

function validateCreateLink(req, res, next) {
  const { originalUrl, title, customAlias, expiresAt } = req.body;
  const errors = [];

  if (!originalUrl || typeof originalUrl !== "string") {
    errors.push("originalUrl is required");
  } else if (
    !validator.isURL(originalUrl, {
      protocols: ["http", "https"],
      require_protocol: true,
    })
  ) {
    errors.push("originalUrl must be a valid http(s) URL");
  }

  if (title !== undefined && typeof title !== "string") {
    errors.push("title must be a string");
  }
  if (title !== undefined && title.length > 200) {
    errors.push("title must be 200 characters or fewer");
  }

  if (customAlias !== undefined && customAlias !== "") {
    if (typeof customAlias !== "string" || !ALIAS_PATTERN.test(customAlias)) {
      errors.push(
        "customAlias must be 3-30 characters and contain only letters, numbers, hyphens, or underscores"
      );
    } else if (isReservedAlias(customAlias)) {
      errors.push(`"${customAlias}" is a reserved alias and cannot be used`);
    }
  }

  if (expiresAt !== undefined && expiresAt !== null && expiresAt !== "") {
    const parsed = new Date(expiresAt);
    if (Number.isNaN(parsed.getTime())) {
      errors.push("expiresAt must be a valid date");
    } else if (parsed.getTime() <= Date.now()) {
      errors.push("expiresAt must be in the future");
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: "Validation failed", details: errors });
  }

  return next();
}

function validateUpdateLink(req, res, next) {
  const { originalUrl, title, expiresAt, isActive } = req.body;
  const errors = [];

  if (originalUrl !== undefined) {
    if (
      typeof originalUrl !== "string" ||
      !validator.isURL(originalUrl, {
        protocols: ["http", "https"],
        require_protocol: true,
      })
    ) {
      errors.push("originalUrl must be a valid http(s) URL");
    }
  }

  if (title !== undefined && (typeof title !== "string" || title.length > 200)) {
    errors.push("title must be a string of 200 characters or fewer");
  }

  if (isActive !== undefined && typeof isActive !== "boolean") {
    errors.push("isActive must be a boolean");
  }

  if (expiresAt !== undefined && expiresAt !== null && expiresAt !== "") {
    const parsed = new Date(expiresAt);
    if (Number.isNaN(parsed.getTime())) {
      errors.push("expiresAt must be a valid date");
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: "Validation failed", details: errors });
  }

  return next();
}

module.exports = { validateCreateLink, validateUpdateLink };
