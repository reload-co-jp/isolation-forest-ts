/**
 * User-facing configuration for {@link IsolationForest}.
 * {@link IsolationForest} の利用者向け設定。
 */
export interface IsolationForestOptions {
  /**
   * Number of isolation trees to build. Default: 100.
   * 構築する分離木の本数。デフォルト: 100。
   */
  nEstimators?: number;
  /**
   * Points sampled (without replacement) per tree. Default: min(256, n).
   * 木ごとに非復元抽出するサンプル数。デフォルト: min(256, n)。
   */
  sampleSize?: number;
  /**
   * Expected fraction of anomalies in the training data, used to derive the
   * `predict()` threshold. `"auto"` uses a fixed default threshold instead.
   * Default: "auto".
   *
   * 学習データ中の異常値の想定割合。`predict()` の閾値算出に使用。
   * `"auto"` 指定時は固定デフォルト閾値を使用。デフォルト: "auto"。
   */
  contamination?: number | "auto";
  /**
   * Fraction (0, 1] of features sampled per tree. Default: 1.0.
   * 木ごとに使用する特徴量の割合 (0, 1]。デフォルト: 1.0。
   */
  maxFeatures?: number;
  /**
   * Seed for the internal PRNG, for reproducible results. Default: random.
   * 内部PRNGのシード値。再現性確保用。デフォルト: ランダム。
   */
  randomSeed?: number;
}

/**
 * {@link IsolationForestOptions} with every field defaulted.
 * {@link IsolationForestOptions} の全項目にデフォルト値を適用したもの。
 */
export interface ResolvedOptions {
  nEstimators: number;
  sampleSize: number;
  contamination: number | "auto";
  maxFeatures: number;
  randomSeed: number | undefined;
}

/**
 * A leaf reached because the subsample was exhausted or the height limit was hit.
 * サブサンプル枯渇 or 高さ上限到達で生成される葉ノード。
 */
export interface ExternalNode {
  type: "external";
  /**
   * Number of training points that landed in this leaf.
   * この葉に属する学習データ点数。
   */
  size: number;
}

/**
 * A branch splitting on a single feature/threshold pair.
 * 特徴量/閾値の組で分岐する内部ノード。
 */
export interface InternalNode {
  type: "internal";
  splitFeature: number;
  splitValue: number;
  left: ITreeNode;
  right: ITreeNode;
}

export type ITreeNode = InternalNode | ExternalNode;

/**
 * JSON-safe representation of a fitted {@link IsolationForest}.
 * 学習済み {@link IsolationForest} のJSON化可能な表現。
 */
export interface SerializedForest {
  version: string;
  options: ResolvedOptions;
  /**
   * Sample size actually used to build the trees (`min(options.sampleSize, n)`).
   * 木構築に実際使用したサンプルサイズ (`min(options.sampleSize, n)`)。
   */
  sampleSizeUsed: number;
  /**
   * Anomaly-score threshold used by `predict()`.
   * `predict()` が使用する異常スコア閾値。
   */
  threshold: number;
  trees: ITreeNode[];
}
