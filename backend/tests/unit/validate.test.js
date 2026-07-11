const { validateCreateLink, validateUpdateLink } = require("../../src/middleware/validate");

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe("validateCreateLink", () => {
  it("calls next() for a valid payload", () => {
    const req = { body: { originalUrl: "https://example.com" } };
    const res = mockRes();
    const next = jest.fn();

    validateCreateLink(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  it("rejects a missing originalUrl", () => {
    const req = { body: {} };
    const res = mockRes();
    const next = jest.fn();

    validateCreateLink(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("rejects a URL without a protocol", () => {
    const req = { body: { originalUrl: "example.com" } };
    const res = mockRes();
    const next = jest.fn();

    validateCreateLink(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("rejects a malformed custom alias", () => {
    const req = { body: { originalUrl: "https://example.com", customAlias: "a b!" } };
    const res = mockRes();
    const next = jest.fn();

    validateCreateLink(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("accepts a well-formed custom alias", () => {
    const req = { body: { originalUrl: "https://example.com", customAlias: "brand-2024" } };
    const res = mockRes();
    const next = jest.fn();

    validateCreateLink(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
  });

  it("rejects an expiresAt in the past", () => {
    const req = {
      body: { originalUrl: "https://example.com", expiresAt: "2000-01-01T00:00:00.000Z" },
    };
    const res = mockRes();
    const next = jest.fn();

    validateCreateLink(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("rejects a title over 200 characters", () => {
    const req = { body: { originalUrl: "https://example.com", title: "x".repeat(201) } };
    const res = mockRes();
    const next = jest.fn();

    validateCreateLink(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
  });
});

describe("validateUpdateLink", () => {
  it("allows a partial update with only isActive", () => {
    const req = { body: { isActive: false } };
    const res = mockRes();
    const next = jest.fn();

    validateUpdateLink(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
  });

  it("rejects a non-boolean isActive", () => {
    const req = { body: { isActive: "yes" } };
    const res = mockRes();
    const next = jest.fn();

    validateUpdateLink(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("rejects an invalid originalUrl on update", () => {
    const req = { body: { originalUrl: "ftp://example.com" } };
    const res = mockRes();
    const next = jest.fn();

    validateUpdateLink(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
  });
});
