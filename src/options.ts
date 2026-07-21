import {
  DEFAULT_CONTAMINATION,
  DEFAULT_MAX_FEATURES,
  DEFAULT_N_ESTIMATORS,
  DEFAULT_SAMPLE_SIZE,
} from "./constants";
import type { IsolationForestOptions, ResolvedOptions } from "./types";

/**
 * Fills in defaults and validates ranges for user-supplied constructor options.
 * コンストラクタに渡されたオプションへデフォルト値を補完し範囲検証を行う。
 */
export function resolveOptions(options: IsolationForestOptions): ResolvedOptions {
  const resolved: ResolvedOptions = {
    nEstimators: options.nEstimators ?? DEFAULT_N_ESTIMATORS,
    sampleSize: options.sampleSize ?? DEFAULT_SAMPLE_SIZE,
    contamination: options.contamination ?? DEFAULT_CONTAMINATION,
    maxFeatures: options.maxFeatures ?? DEFAULT_MAX_FEATURES,
    randomSeed: options.randomSeed,
  };

  if (!Number.isInteger(resolved.nEstimators) || resolved.nEstimators <= 0) {
    throw new Error("IsolationForest option 'nEstimators' must be a positive integer.");
  }
  if (!Number.isInteger(resolved.sampleSize) || resolved.sampleSize <= 0) {
    throw new Error("IsolationForest option 'sampleSize' must be a positive integer.");
  }
  if (resolved.maxFeatures <= 0 || resolved.maxFeatures > 1) {
    throw new Error("IsolationForest option 'maxFeatures' must be in the range (0, 1].");
  }
  if (resolved.contamination !== "auto" && (resolved.contamination <= 0 || resolved.contamination >= 1)) {
    throw new Error("IsolationForest option 'contamination' must be \"auto\" or a number in (0, 1).");
  }

  return resolved;
}
