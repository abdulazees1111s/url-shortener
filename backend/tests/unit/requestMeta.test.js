const { parseRequestMeta, resolveCountry, extractClientIp } = require("../../src/utils/requestMeta");

function mockReq({ ua = "", referer, forwardedFor, remoteAddress = "1.2.3.4" } = {}) {
  return {
    headers: {
      "user-agent": ua,
      ...(referer ? { referer } : {}),
      ...(forwardedFor ? { "x-forwarded-for": forwardedFor } : {}),
    },
    socket: { remoteAddress },
    ip: remoteAddress,
  };
}

describe("parseRequestMeta", () => {
  it("parses a common Chrome/Windows user agent", () => {
    const ua =
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0 Safari/537.36";
    const meta = parseRequestMeta(mockReq({ ua }));

    expect(meta.browser).toBe("Chrome");
    expect(meta.os).toBe("Windows");
  });

  it("defaults referrer to Direct when no referer header is present", () => {
    const meta = parseRequestMeta(mockReq({}));
    expect(meta.referrer).toBe("Direct");
  });

  it("extracts hostname from a valid referer header", () => {
    const meta = parseRequestMeta(mockReq({ referer: "https://google.com/search?q=x" }));
    expect(meta.referrer).toBe("google.com");
  });

  it("falls back to Direct for a malformed referer header instead of throwing", () => {
    expect(() => parseRequestMeta(mockReq({ referer: "not a url" }))).not.toThrow();
    const meta = parseRequestMeta(mockReq({ referer: "not a url" }));
    expect(meta.referrer).toBe("Direct");
  });

  it("returns Unknown country for localhost", () => {
    expect(resolveCountry("127.0.0.1")).toBe("Unknown");
    expect(resolveCountry("::1")).toBe("Unknown");
  });

  it("is deterministic for the same IP", () => {
    expect(resolveCountry("8.8.8.8")).toBe(resolveCountry("8.8.8.8"));
  });
});

describe("extractClientIp", () => {
  it("prefers X-Forwarded-For when present", () => {
    const ip = extractClientIp(mockReq({ forwardedFor: "9.9.9.9, 1.1.1.1" }));
    expect(ip).toBe("9.9.9.9");
  });

  it("falls back to the socket remote address", () => {
    const ip = extractClientIp(mockReq({ remoteAddress: "5.5.5.5" }));
    expect(ip).toBe("5.5.5.5");
  });
});
