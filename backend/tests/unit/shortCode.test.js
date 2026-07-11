jest.mock("../../src/models/Link");

const Link = require("../../src/models/Link");
const { generateUniqueShortCode, isReservedAlias } = require("../../src/utils/shortCode");

describe("generateUniqueShortCode", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("returns a 7-character code when there is no collision", async () => {
    Link.findOne.mockReturnValue({ lean: () => Promise.resolve(null) });

    const code = await generateUniqueShortCode();

    expect(code).toHaveLength(7);
    expect(Link.findOne).toHaveBeenCalledTimes(1);
  });

  it("retries when the generated code already exists, then succeeds", async () => {
    let call = 0;
    Link.findOne.mockImplementation(() => ({
      lean: () => Promise.resolve(call++ === 0 ? { shortCode: "taken" } : null),
    }));

    const code = await generateUniqueShortCode();

    expect(code).toHaveLength(7);
    expect(Link.findOne).toHaveBeenCalledTimes(2);
  });

  it("throws after exhausting all attempts on persistent collisions", async () => {
    Link.findOne.mockReturnValue({ lean: () => Promise.resolve({ shortCode: "taken" }) });

    await expect(generateUniqueShortCode()).rejects.toThrow(
      "Failed to generate a unique short code"
    );
    expect(Link.findOne).toHaveBeenCalledTimes(5);
  });
});

describe("isReservedAlias", () => {
  it("flags known reserved words regardless of case", () => {
    expect(isReservedAlias("admin")).toBe(true);
    expect(isReservedAlias("ADMIN")).toBe(true);
    expect(isReservedAlias("Dashboard")).toBe(true);
  });

  it("allows a non-reserved alias", () => {
    expect(isReservedAlias("summer-sale")).toBe(false);
  });
});
