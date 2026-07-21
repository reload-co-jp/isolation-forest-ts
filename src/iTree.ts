import { averagePathLengthNormalization } from "./normalization";
import type { RandomFn } from "./random";
import type { ITreeNode } from "./types";

/** Splittable feature indices: those with more than one distinct value in `data`. */
function findSplittableFeatures(data: readonly number[][], featureIndices: readonly number[]): number[] {
  return featureIndices.filter((featureIndex) => {
    let min = Infinity;
    let max = -Infinity;
    for (const row of data) {
      const value = row[featureIndex];
      if (value < min) min = value;
      if (value > max) max = value;
    }
    return min !== max;
  });
}

/**
 * Recursively builds one isolation tree by repeatedly splitting `data` on a
 * random feature at a random threshold, until either the height limit is
 * reached or a subset can no longer be split (single point, or every
 * remaining feature is constant).
 */
export function buildTree(
  data: number[][],
  currentHeight: number,
  heightLimit: number,
  featureIndices: readonly number[],
  rand: RandomFn,
): ITreeNode {
  if (currentHeight >= heightLimit || data.length <= 1) {
    return { type: "external", size: data.length };
  }

  const splittableFeatures = findSplittableFeatures(data, featureIndices);
  if (splittableFeatures.length === 0) {
    return { type: "external", size: data.length };
  }

  const splitFeature = splittableFeatures[Math.floor(rand() * splittableFeatures.length)];

  let min = Infinity;
  let max = -Infinity;
  for (const row of data) {
    const value = row[splitFeature];
    if (value < min) min = value;
    if (value > max) max = value;
  }
  const splitValue = min + rand() * (max - min);

  const left: number[][] = [];
  const right: number[][] = [];
  for (const row of data) {
    (row[splitFeature] < splitValue ? left : right).push(row);
  }

  return {
    type: "internal",
    splitFeature,
    splitValue,
    left: buildTree(left, currentHeight + 1, heightLimit, featureIndices, rand),
    right: buildTree(right, currentHeight + 1, heightLimit, featureIndices, rand),
  };
}

/**
 * Path length h(x): edges traversed from the root to the leaf containing
 * `point`, plus c(leaf.size) to account for points that share a leaf instead
 * of being isolated down to a single point.
 */
export function computePathLength(point: readonly number[], node: ITreeNode, currentHeight: number): number {
  if (node.type === "external") {
    return currentHeight + averagePathLengthNormalization(node.size);
  }
  const branch = point[node.splitFeature] < node.splitValue ? node.left : node.right;
  return computePathLength(point, branch, currentHeight + 1);
}
