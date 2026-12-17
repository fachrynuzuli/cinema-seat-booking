import { describe, expect, it } from "vitest";

import { calculateTicketTotal } from "@/lib/booking";

describe("booking totals", () => {
  it("returns zero when no seats are selected", () => {
    expect(calculateTicketTotal(0)).toBe(0);
  });

  it("multiplies the example ticket price by the selected seats", () => {
    expect(calculateTicketTotal(3)).toBe(135_000);
  });
});