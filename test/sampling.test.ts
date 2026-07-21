import { describe, expect, it } from "vitest";
import { createRandom } from "../src/random";
import { pickRandomIndices, sampleFeatureIndices, sampleRows } from "../src/sampling";

describe("pickRandomIndices", () => {
  it("returns the requested count of distinct indices within range", () => {
    const rand = createRandom(1);
    const indices = pickRandomIndices(10, 4, rand);

    expect(indices).toHaveLength(4);
    expect(new Set(indices).size).toBe(4);
    indices.forEach((i) => {
      expect(i).toBeGreaterThanOrEqual(0);
      expect(i).toBeLessThan(10);
    });
  });

  it("caps count at total", () => {
    const rand = createRandom(1);
    expect(pickRandomIndices(3, 10, rand)).toHaveLength(3);
  });
});

describe("sampleRows / sampleFeatureIndices", () => {
  it("samples without replacement from the source rows", () => {
    const rand = createRandom(2);
    const data = [[1], [2], [3], [4], [5]];
    const sample = sampleRows(data, 3, rand);

    expect(sample).toHaveLength(3);
    sample.forEach((row) => expect(data).toContainEqual(row));
  });

  it("derives feature count from maxFeatures fraction", () => {
    const rand = createRandom(2);
    expect(sampleFeatureIndices(4, 0.5, rand)).toHaveLength(2);
    expect(sampleFeatureIndices(4, 1, rand)).toHaveLength(4);
  });
});
