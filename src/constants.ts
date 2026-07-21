export const DEFAULT_N_ESTIMATORS = 100;
export const DEFAULT_SAMPLE_SIZE = 256;
export const DEFAULT_MAX_FEATURES = 1.0;
export const DEFAULT_CONTAMINATION: number | "auto" = "auto";

/** Anomaly-score threshold used when `contamination` is `"auto"`. */
export const DEFAULT_THRESHOLD = 0.6;

/** Euler-Mascheroni constant, used in the average-path-length normalization c(n). */
export const EULER_MASCHERONI = 0.5772156649015329;

/** Bumped whenever the {@link SerializedForest} shape changes in a breaking way. */
export const SERIALIZATION_VERSION = "1";
