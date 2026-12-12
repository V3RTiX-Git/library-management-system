
import { calculateFine } from "./fine-calculator";

describe("calculateFine", () => {
  it("returns zero for an on-time return", () => {
    expect(
      calculateFine(
        new Date("2026-12-10T00:00:00Z"),
        new Date("2026-12-10T00:00:00Z"),
        5,
      ),
    ).toBe(0);
  });

  it("returns zero when returned before due date", () => {
    expect(
      calculateFine(
        new Date("2026-12-10T00:00:00Z"),
        new Date("2026-12-08T00:00:00Z"),
        5,
      ),
    ).toBe(0);
  });

  it("calculates the accumulated late fee", () => {
    expect(
      calculateFine(
        new Date("2026-12-10T00:00:00Z"),
        new Date("2026-12-13T00:00:00Z"),
        5,
      ),
    ).toBe(15);
  });

  it("rejects a negative fine rate", () => {
    expect(() =>
      calculateFine(
        new Date("2026-12-10"),
        new Date("2026-12-13"),
        -5,
      ),
    ).toThrow("Fine rate cannot be negative");
  });

  it("rounds fine amounts to two decimal places", () => {
    expect(
      calculateFine(
        new Date("2026-12-10"),
        new Date("2026-12-12"),
        2.555,
      ),
    ).toBe(5.11);
  });
});
