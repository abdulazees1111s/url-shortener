const { UAParser } = require("ua-parser-js");

// Countries are resolved from IP in a real deployment via a geo-IP service
// (e.g. MaxMind, ipapi). Assessment environments don't have outbound access
// to a paid geo-IP provider, so we mock a deterministic-ish resolution here.
// Swapping this for a real provider only requires changing resolveCountry.
const MOCK_COUNTRIES = [
  "United States",
  "India",
  "United Kingdom",
  "Germany",
  "Brazil",
  "Canada",
  "Australia",
  "Unknown",
];

function resolveCountry(ip) {
  if (!ip) return "Unknown";
  if (ip === "::1" || ip === "127.0.0.1") return "Unknown";

  let hash = 0;
  for (let i = 0; i < ip.length; i += 1) {
    hash = (hash * 31 + ip.charCodeAt(i)) >>> 0;
  }
  return MOCK_COUNTRIES[hash % MOCK_COUNTRIES.length];
}

function extractClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.socket?.remoteAddress || req.ip || "";
}

function parseRequestMeta(req) {
  const parser = new UAParser(req.headers["user-agent"] || "");
  const uaResult = parser.getResult();

  const referrerHeader = req.headers.referer || req.headers.referrer;
  const ip = extractClientIp(req);

  let referrer = "Direct";
  if (referrerHeader) {
    try {
      referrer = new URL(referrerHeader).hostname;
    } catch {
      referrer = "Direct";
    }
  }

  return {
    browser: uaResult.browser.name || "Unknown",
    os: uaResult.os.name || "Unknown",
    device: uaResult.device.type || "desktop",
    referrer,
    country: resolveCountry(ip),
  };
}

module.exports = { parseRequestMeta, resolveCountry, extractClientIp };
