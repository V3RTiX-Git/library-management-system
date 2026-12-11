
import { calculateFine } from "./fine-calculator";

describe("calculateFine", () => {
  it("returns zero for an on-time return", () => {
    const dueDate = new Date("2026-12-10T00:00:00");
    const returnDate = new Date("2026-12-10T00:00:00");

    expect(calculateFine(dueDate, returnDate, 5)).toBe(0);
  });

  it("calculates a fine for a late return", () => {
    const dueDate = new Date("2026-12-10T00:00:00");
    const returnDate = new Date("2026-12-13T00:00:00");

    expect(calculateFine(dueDate, returnDate, 5)).toBe(15);
  });
});
