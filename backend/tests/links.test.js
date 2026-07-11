const request = require("supertest");
const createApp = require("../src/app");
const Link = require("../src/models/Link");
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

describe("POST /api/links", () => {
  it("creates a short link with an auto-generated code", async () => {
    const res = await request(app)
      .post("/api/links")
      .send({ title: "Docs", originalUrl: "https://example.com/docs" });

    expect(res.status).toBe(201);
    expect(res.body.shortCode).toHaveLength(7);
    expect(res.body.originalUrl).toBe("https://example.com/docs");
    expect(res.body.clicks).toBe(0);
  });

  it("creates a short link with a custom alias", async () => {
    const res = await request(app)
      .post("/api/links")
      .send({ originalUrl: "https://example.com", customAlias: "my-brand" });

    expect(res.status).toBe(201);
    expect(res.body.shortCode).toBe("my-brand");
    expect(res.body.isCustomAlias).toBe(true);
  });

  it("rejects a duplicate custom alias", async () => {
    await request(app)
      .post("/api/links")
      .send({ originalUrl: "https://example.com/a", customAlias: "dup" });

    const res = await request(app)
      .post("/api/links")
      .send({ originalUrl: "https://example.com/b", customAlias: "dup" });

    expect(res.status).toBe(409);
  });

  it("rejects a reserved alias", async () => {
    const res = await request(app)
      .post("/api/links")
      .send({ originalUrl: "https://example.com", customAlias: "admin" });

    expect(res.status).toBe(400);
  });

  it("rejects an invalid URL", async () => {
    const res = await request(app).post("/api/links").send({ originalUrl: "not-a-url" });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Validation failed");
  });

  it("rejects an expiry date in the past", async () => {
    const res = await request(app).post("/api/links").send({
      originalUrl: "https://example.com",
      expiresAt: "2020-01-01T00:00:00.000Z",
    });
    expect(res.status).toBe(400);
  });
});

describe("GET /api/links", () => {
  beforeEach(async () => {
    await Link.create([
      { title: "Alpha", originalUrl: "https://a.com", shortCode: "aaa1111" },
      { title: "Beta", originalUrl: "https://b.com", shortCode: "bbb2222" },
      {
        title: "Disabled",
        originalUrl: "https://c.com",
        shortCode: "ccc3333",
        isActive: false,
      },
    ]);
  });

  it("lists non-deleted links with pagination metadata", async () => {
    const res = await request(app).get("/api/links");
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(3);
    expect(res.body.pagination.total).toBe(3);
  });

  it("filters by search term across title and url", async () => {
    const res = await request(app).get("/api/links?search=Alpha");
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe("Alpha");
  });

  it("filters by status=disabled", async () => {
    const res = await request(app).get("/api/links?status=disabled");
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe("Disabled");
  });

  it("paginates results", async () => {
    const res = await request(app).get("/api/links?page=1&limit=2");
    expect(res.body.data).toHaveLength(2);
    expect(res.body.pagination.totalPages).toBe(2);
  });
});

describe("PATCH /api/links/:id/toggle and DELETE", () => {
  it("toggles a link's active state", async () => {
    const link = await Link.create({ originalUrl: "https://x.com", shortCode: "xxx0000" });

    const res = await request(app).patch(`/api/links/${link._id}/toggle`);
    expect(res.status).toBe(200);
    expect(res.body.isActive).toBe(false);
  });

  it("soft deletes a link instead of removing it", async () => {
    const link = await Link.create({ originalUrl: "https://y.com", shortCode: "yyy0000" });

    const res = await request(app).delete(`/api/links/${link._id}`);
    expect(res.status).toBe(204);

    const stillInDb = await Link.findById(link._id);
    expect(stillInDb).not.toBeNull();
    expect(stillInDb.isDeleted).toBe(true);

    const listRes = await request(app).get("/api/links");
    expect(listRes.body.data.find((l) => l.id === String(link._id))).toBeUndefined();
  });

  it("returns 404 when toggling a link that doesn't exist", async () => {
    const res = await request(app).patch("/api/links/64b6f0f1f1f1f1f1f1f1f1f1/toggle");
    expect(res.status).toBe(404);
  });
});
