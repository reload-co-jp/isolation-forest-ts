import { EULER_MASCHERONI } from "./constants";

/**
 * Harmonic number approximation H(i) ≈ ln(i) + γ.
 * 調和数近似 H(i) ≈ ln(i) + γ。
 */
function harmonicNumber(i: number): number {
  return Math.log(i) + EULER_MASCHERONI;
}

/**
 * Average path length of an unsuccessful search in a binary search tree of
 * `n` nodes, c(n). Used to normalize path lengths of leaves that were not
 * fully split down to a single point, and to scale the final anomaly score.
 *
 * `n` ノードの二分探索木における探索失敗時の平均パス長 c(n)。
 * 1点まで分割しきれなかった葉のパス長正規化、および最終的な異常スコアの
 * スケーリングに使用する。
 */
export function averagePathLengthNormalization(n: number): number {
  if (n <= 0) return 0;
  if (n === 1) return 1;
  return 2 * harmonicNumber(n - 1) - (2 * (n - 1)) / n;
}
