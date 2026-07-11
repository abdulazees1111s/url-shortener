const request = require("supertest");
const createApp = require("../src/app");
const Link = require("../src/models/Link");
const Click = require("../src/models/Click");
const { connect, closeDatabase, clearDatabase } = require("./setup");

const app = createApp();

beforeAll(async () => {
  await connect();
});

afterEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe("GET /:code", () => {
  it("redirects to the original URL and increments clicks", async () => {
    const link = await Link.create({
      originalUrl: "https://example.com/target",
      shortCode: "goto123",
    });

    const res = await request(app).get("/goto123");
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe("https://example.com/target");

    // click increments and analytics logging happen after the response is
    // sent, so poll briefly rather than asserting immediately
    await new Promise((r) => setTimeout(r, 50));
    const updated = await Link.findById(link._id);
    expect(updated.clicks).toBe(1);

    const clicks = await Click.find({ link: link._id });
    expect(clicks).toHaveLength(1);
  });

  it("returns 404 for an unknown short code", async () => {
    const res = await request(app).get("/doesnotexist");
    expect(res.status).toBe(404);
  });

  it("returns 410 for a disabled link", async () => {
    await Link.create({
      originalUrl: "https://example.com",
      shortCode: "disabled1",
      isActive: false,
    });

    const res = await request(app).get("/disabled1");
    expect(res.status).toBe(410);
  });

  it("returns 410 for an expired link", async () => {
    await Link.create({
      originalUrl: "https://example.com",
      shortCode: "expired1",
      expiresAt: new Date(Date.now() - 1000 * 60),
    });

    const res = await request(app).get("/expired1");
    expect(res.status).toBe(410);
  });

  it("returns 404 for a soft-deleted link", async () => {
    await Link.create({
      originalUrl: "https://example.com",
      shortCode: "deleted1",
      isDeleted: true,
    });

    const res = await request(app).get("/deleted1");
    expect(res.status).toBe(404);
  });
});

describe("GET /api/links/:id/analytics", () => {
  it("aggregates click data by day, referrer, browser, device, and country", async () => {
    const link = await Link.create({
      originalUrl: "https://example.com",
      shortCode: "stats001",
      clicks: 2,
    });

    await Click.create([
      { link: link._id, browser: "Chrome", os: "Windows", device: "desktop", country: "India", referrer: "google.com" },
      { link: link._id, browser: "Safari", os: "macOS", device: "mobile", country: "United States", referrer: "Direct" },
    ]);

    const res = await request(app).get(`/api/links/${link._id}/analytics`);
    expect(res.status).toBe(200);
    expect(res.body.totalClicks).toBe(2);
    expect(res.body.browsers.length).toBeGreaterThan(0);
    expect(res.body.countries.length).toBeGreaterThan(0);
  });

  it("returns 404 for analytics on a missing link", async () => {
    const res = await request(app).get("/api/links/64b6f0f1f1f1f1f1f1f1f1f1/analytics");
    expect(res.status).toBe(404);
  });
});
