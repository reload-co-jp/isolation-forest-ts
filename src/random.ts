export type RandomFn = () => number;

/**
 * Creates a PRNG returning floats in [0, 1). Without a seed, falls back to
 * `Math.random` for speed. With a seed, uses mulberry32 so runs are
 * reproducible across `fit()` calls and across machines.
 */
export function createRandom(seed?: number): RandomFn {
  if (seed === undefined) {
    return Math.random;
  }

  let state = seed >>> 0;

  return function mulberry32(): number {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
