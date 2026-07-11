import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import StatusBadge from "../StatusBadge";

describe("StatusBadge", () => {
  it("shows Active for an active, non-expired link", () => {
    render(<StatusBadge link={{ isActive: true, isExpired: false }} />);
    expect(screen.getByText("Active")).toBeInTheDocument();
  });

  it("shows Disabled when isActive is false", () => {
    render(<StatusBadge link={{ isActive: false, isExpired: false }} />);
    expect(screen.getByText("Disabled")).toBeInTheDocument();
  });

  it("shows Expired when the link has passed its expiry, even if still active", () => {
    render(<StatusBadge link={{ isActive: true, isExpired: true }} />);
    expect(screen.getByText("Expired")).toBeInTheDocument();
  });

  it("prioritizes Expired over Disabled", () => {
    render(<StatusBadge link={{ isActive: false, isExpired: true }} />);
    expect(screen.getByText("Expired")).toBeInTheDocument();
  });
});
