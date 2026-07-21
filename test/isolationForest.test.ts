import { describe, expect, it } from "vitest";
import { IsolationForest } from "../src/IsolationForest";

/** A tight cluster around the origin plus one far-away outlier. */
function clusterWithOutlier(): number[][] {
  const cluster: number[][] = [];
  for (let i = 0; i < 100; i++) {
    cluster.push([Math.random() * 0.1, Math.random() * 0.1]);
  }
  cluster.push([50, 50]);
  return cluster;
}

describe("IsolationForest", () => {
  it("scores the outlier higher than the cluster points", () => {
    const data = clusterWithOutlier();
    const forest = new IsolationForest({ randomSeed: 42 }).fit(data);
    const scores = forest.score(data);

    const outlierScore = scores[scores.length - 1];
    const clusterScores = scores.slice(0, -1);
    const maxClusterScore = Math.max(...clusterScores);

    expect(outlierScore).toBeGreaterThan(maxClusterScore);
  });

  it("predicts -1 for the outlier and 1 for cluster points, given contamination", () => {
    const data = clusterWithOutlier();
    const forest = new IsolationForest({ randomSeed: 42, contamination: 0.01 }).fit(data);
    const labels = forest.predict(data);

    expect(labels[labels.length - 1]).toBe(-1);
    expect(labels.slice(0, -1).every((label) => label === 1)).toBe(true);
  });

  it("is deterministic for a fixed randomSeed", () => {
    const data = clusterWithOutlier();
    const forestA = new IsolationForest({ randomSeed: 7 }).fit(data);
    const forestB = new IsolationForest({ randomSeed: 7 }).fit(data);

    expect(forestA.score(data)).toEqual(forestB.score(data));
  });

  it("round-trips through toJSON/fromJSON", () => {
    const data = clusterWithOutlier();
    const forest = new IsolationForest({ randomSeed: 7 }).fit(data);
    const restored = IsolationForest.fromJSON(forest.toJSON());

    expect(restored.score(data)).toEqual(forest.score(data));
    expect(restored.predict(data)).toEqual(forest.predict(data));
  });

  it("decisionFunction is the inverse sign convention of the threshold check", () => {
    const data = clusterWithOutlier();
    const forest = new IsolationForest({ randomSeed: 42, contamination: 0.01 }).fit(data);
    const scores = forest.score(data);
    const decision = forest.decisionFunction(data);
    const labels = forest.predict(data);

    labels.forEach((label, i) => {
      // predict() flags anomalies via score >= threshold, i.e. decision <= 0.
      expect(decision[i] <= 0).toBe(label === -1);
      expect(decision[i]).not.toBeNaN();
      expect(scores[i]).toBeGreaterThanOrEqual(0);
    });
  });

  it("throws when scoring before fit", () => {
    const forest = new IsolationForest();
    expect(() => forest.score([[1, 2]])).toThrow();
  });

  it("throws on empty training data", () => {
    const forest = new IsolationForest();
    expect(() => forest.fit([])).toThrow();
  });

  it("throws on ragged feature vectors", () => {
    const forest = new IsolationForest();
    expect(() =>
      forest.fit([
        [1, 2],
        [1, 2, 3],
      ]),
    ).toThrow();
  });

  it("rejects invalid options", () => {
    expect(() => new IsolationForest({ nEstimators: 0 })).toThrow();
    expect(() => new IsolationForest({ sampleSize: -1 })).toThrow();
    expect(() => new IsolationForest({ maxFeatures: 1.5 })).toThrow();
    expect(() => new IsolationForest({ contamination: 0 })).toThrow();
  });
});
