/**
 * Anomaly-score cutoff such that roughly `contamination` fraction of `scores`
 * fall at or above it (sklearn-style contamination-to-threshold conversion).
 *
 * `scores` のうち概ね `contamination` 割合が閾値以上となるような異常スコア
 * カットオフ値(sklearn方式のcontamination→閾値変換)。
 */
export function quantileScoreThreshold(scores: readonly number[], contamination: number): number {
  const sorted = [...scores].sort((a, b) => b - a);
  const index = Math.min(sorted.length - 1, Math.max(0, Math.round(contamination * sorted.length) - 1));
  return sorted[index];
}
