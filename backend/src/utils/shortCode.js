const { customAlphabet } = require("nanoid");
const Link = require("../models/Link");

// Avoid visually ambiguous characters (0/O, 1/l/I) in generated codes.
const ALPHABET = "23456789abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
const generate = customAlphabet(ALPHABET, 7);

const RESERVED_ALIASES = new Set([
  "api",
  "admin",
  "dashboard",
  "analytics",
  "health",
  "static",
  "favicon.ico",
]);

/**
 * Generates a short code that doesn't currently exist in the database.
 * Retries a handful of times before giving up, which is effectively
 * impossible to exhaust given the alphabet/length combination.
 */
async function generateUniqueShortCode() {
  const MAX_ATTEMPTS = 5;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const code = generate();
    // eslint-disable-next-line no-await-in-loop
    const existing = await Link.findOne({ shortCode: code }).lean();
    if (!existing) return code;
  }

  throw new Error("Failed to generate a unique short code, please retry");
}

function isReservedAlias(alias) {
  return RESERVED_ALIASES.has(alias.toLowerCase());
}

module.exports = { generateUniqueShortCode, isReservedAlias };
