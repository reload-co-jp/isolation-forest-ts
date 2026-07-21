/** User-facing configuration for {@link IsolationForest}. */
export interface IsolationForestOptions {
  /** Number of isolation trees to build. Default: 100. */
  nEstimators?: number;
  /** Points sampled (without replacement) per tree. Default: min(256, n). */
  sampleSize?: number;
  /**
   * Expected fraction of anomalies in the training data, used to derive the
   * `predict()` threshold. `"auto"` uses a fixed default threshold instead.
   * Default: "auto".
   */
  contamination?: number | "auto";
  /** Fraction (0, 1] of features sampled per tree. Default: 1.0. */
  maxFeatures?: number;
  /** Seed for the internal PRNG, for reproducible results. Default: random. */
  randomSeed?: number;
}

/** {@link IsolationForestOptions} with every field defaulted. */
export interface ResolvedOptions {
  nEstimators: number;
  sampleSize: number;
  contamination: number | "auto";
  maxFeatures: number;
  randomSeed: number | undefined;
}

/** A leaf reached because the subsample was exhausted or the height limit was hit. */
export interface ExternalNode {
  type: "external";
  /** Number of training points that landed in this leaf. */
  size: number;
}

/** A branch splitting on a single feature/threshold pair. */
export interface InternalNode {
  type: "internal";
  splitFeature: number;
  splitValue: number;
  left: ITreeNode;
  right: ITreeNode;
}

export type ITreeNode = InternalNode | ExternalNode;

/** JSON-safe representation of a fitted {@link IsolationForest}. */
export interface SerializedForest {
  version: string;
  options: ResolvedOptions;
  /** Sample size actually used to build the trees (`min(options.sampleSize, n)`). */
  sampleSizeUsed: number;
  /** Anomaly-score threshold used by `predict()`. */
  threshold: number;
  trees: ITreeNode[];
}
