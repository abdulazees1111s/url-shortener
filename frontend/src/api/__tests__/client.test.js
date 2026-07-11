import { describe, it, expect } from "vitest";
import { extractErrorMessage } from "../client";

describe("extractErrorMessage", () => {
  it("joins validation detail arrays into a single message", () => {
    const err = { response: { data: { details: ["a is required", "b is invalid"] } } };
    expect(extractErrorMessage(err)).toBe("a is required, b is invalid");
  });

  it("falls back to the error field when there are no details", () => {
    const err = { response: { data: { error: "Not found" } } };
    expect(extractErrorMessage(err)).toBe("Not found");
  });

  it("falls back to a generic message when the response is missing", () => {
    expect(extractErrorMessage({})).toBe("Something went wrong. Please try again.");
  });
});
