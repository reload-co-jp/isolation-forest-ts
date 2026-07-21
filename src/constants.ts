export const DEFAULT_N_ESTIMATORS = 100;
export const DEFAULT_SAMPLE_SIZE = 256;
export const DEFAULT_MAX_FEATURES = 1.0;
export const DEFAULT_CONTAMINATION: number | "auto" = "auto";

/**
 * Anomaly-score threshold used when `contamination` is `"auto"`.
 * `contamination` が `"auto"` の場合に使用する異常スコア閾値。
 */
export const DEFAULT_THRESHOLD = 0.6;

/**
 * Euler-Mascheroni constant, used in the average-path-length normalization c(n).
 * オイラー・マスケローニ定数。平均パス長正規化 c(n) の計算に使用。
 */
export const EULER_MASCHERONI = 0.5772156649015329;

/**
 * Bumped whenever the {@link SerializedForest} shape changes in a breaking way.
 * {@link SerializedForest} の形式に破壊的変更が入る度に更新する。
 */
export const SERIALIZATION_VERSION = "1";
