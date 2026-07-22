import { describe, expect, it } from "vitest";
import { averagePathLengthNormalization } from "../src/normalization";

describe("averagePathLengthNormalization", () => {
  it("returns 0 for n <= 1", () => {
    expect(averagePathLengthNormalization(0)).toBe(0);
    expect(averagePathLengthNormalization(-5)).toBe(0);
    expect(averagePathLengthNormalization(1)).toBe(0);
  });

  it("returns 1 for n === 2 (per Liu et al.'s special case)", () => {
    expect(averagePathLengthNormalization(2)).toBe(1);
  });

  it("matches the known c(n) formula for n > 1", () => {
    // c(256) ≈ 10.244770... per Liu et al.'s reference implementation.
    expect(averagePathLengthNormalization(256)).toBeCloseTo(10.2447, 3);
  });
});
