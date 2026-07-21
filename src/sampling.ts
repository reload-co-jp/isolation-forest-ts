import type { RandomFn } from "./random";

/**
 * Picks `count` distinct indices in `[0, total)` without replacement, via a
 * partial Fisher-Yates shuffle (stops after `count` swaps instead of
 * shuffling the whole array).
 */
export function pickRandomIndices(total: number, count: number, rand: RandomFn): number[] {
  const indices = Array.from({ length: total }, (_, i) => i);
  const size = Math.min(count, total);

  for (let i = 0; i < size; i++) {
    const j = i + Math.floor(rand() * (total - i));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  return indices.slice(0, size);
}

/** Samples `sampleSize` rows from `data` without replacement. */
export function sampleRows<T>(data: readonly T[], sampleSize: number, rand: RandomFn): T[] {
  return pickRandomIndices(data.length, sampleSize, rand).map((i) => data[i]);
}

/** Picks the feature indices a single tree is allowed to split on. */
export function sampleFeatureIndices(numFeatures: number, maxFeatures: number, rand: RandomFn): number[] {
  const count = Math.max(1, Math.round(maxFeatures * numFeatures));
  return pickRandomIndices(numFeatures, count, rand);
}
