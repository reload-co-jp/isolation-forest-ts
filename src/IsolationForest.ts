import { DEFAULT_THRESHOLD, SERIALIZATION_VERSION } from "./constants";
import { averagePathLengthNormalization } from "./normalization";
import { resolveOptions } from "./options";
import { createRandom } from "./random";
import { sampleFeatureIndices, sampleRows } from "./sampling";
import { quantileScoreThreshold } from "./thresholds";
import { buildTree } from "./tree/build";
import { computePathLength } from "./tree/pathLength";
import type { IsolationForestOptions, ITreeNode, ResolvedOptions, SerializedForest } from "./types";
import { assertFitted, validateTrainingData } from "./validation";

/**
 * Isolation Forest anomaly detector (Liu, Ting & Zhou, 2008).
 *
 * Anomalies are isolated by fewer random splits than normal points, so the
 * average path length to a point's leaf across many random trees serves as
 * an anomaly score without requiring labeled data or distance computation.
 *
 * Isolation Forest 異常検知器(Liu, Ting & Zhou, 2008)。
 *
 * 異常値は正常点より少ない無作為分割で分離される。よって多数の無作為木上での
 * 葉までの平均パス長が、ラベル付きデータや距離計算を必要とせず異常スコアとして
 * 機能する。
 */
export class IsolationForest {
  private readonly options: ResolvedOptions;
  private trees: ITreeNode[] = [];
  private sampleSizeUsed = 0;
  private threshold = DEFAULT_THRESHOLD;
  private fitted = false;

  constructor(options: IsolationForestOptions = {}) {
    this.options = resolveOptions(options);
  }

  /**
   * Builds the forest from an array of equal-length feature vectors.
   * 等長の特徴ベクトル配列から森を構築する。
   */
  fit(data: number[][]): this {
    // 1. Validate input: every row must be a numeric vector of the same length.
    validateTrainingData(data);

    const rand = createRandom(this.options.randomSeed);
    const numFeatures = data[0].length;
    // 2. Each tree sees at most `sampleSize` points, never more than the
    //    training set itself.
    this.sampleSizeUsed = Math.min(this.options.sampleSize, data.length);

    // 3. Trees stop splitting once their expected depth matches a full binary
    // tree over the sample (log2 of the sample size), per Liu et al.
    // Liu et al. に基づき、木はサンプルに対する完全二分木の期待深さ
    // (サンプルサイズのlog2)に達したら分割を停止する。
    const heightLimit = Math.ceil(Math.log2(Math.max(this.sampleSizeUsed, 2)));

    // 4. Build the forest: each tree gets its own random subsample of rows
    //    and its own random subset of features (feature bagging).
    this.trees = Array.from({ length: this.options.nEstimators }, () => {
      const sample = sampleRows(data, this.sampleSizeUsed, rand);
      const featureIndices = sampleFeatureIndices(numFeatures, this.options.maxFeatures, rand);
      return buildTree(sample, 0, heightLimit, featureIndices, rand);
    });

    this.fitted = true;
    // 5. Derive the predict() threshold from the trained forest's own scores.
    this.threshold = this.resolveThreshold(data);
    return this;
  }

  /**
   * Anomaly scores in [0, 1] for each input vector: values near 1 indicate
   * anomalies, values near 0 indicate normal points, ~0.5 indicates no
   * distinct anomalies in the sample.
   *
   * 各入力ベクトルの異常スコア [0, 1]。1に近いほど異常、0に近いほど正常、
   * ~0.5はサンプル中に明確な異常がないことを示す。
   */
  score(data: number[][]): number[] {
    assertFitted(this.fitted);
    // c(sampleSizeUsed): normalization term shared by every point, so it is
    // computed once here rather than inside the per-point loop below.
    const normalization = averagePathLengthNormalization(this.sampleSizeUsed);

    return data.map((point) => {
      // Average h(x) across every tree in the forest.
      const totalPathLength = this.trees.reduce((sum, tree) => sum + computePathLength(point, tree, 0), 0);
      const averagePathLength = totalPathLength / this.trees.length;
      // s(x, n) = 2 ^ ( -E[h(x)] / c(n) ) — see README "Scoring" section.
      return Math.pow(2, -averagePathLength / normalization);
    });
  }

  /**
   * Labels each input vector: -1 for anomalies, 1 for normal points.
   * 各入力ベクトルをラベル付け: -1が異常、1が正常。
   */
  predict(data: number[][]): (1 | -1)[] {
    return this.score(data).map((s) => (s >= this.threshold ? -1 : 1));
  }

  /**
   * scikit-learn-style decision function: positive = normal, negative = anomaly.
   * scikit-learn方式の決定関数: 正の値=正常、負の値=異常。
   */
  decisionFunction(data: number[][]): number[] {
    return this.score(data).map((s) => this.threshold - s);
  }

  /**
   * Serializes the fitted forest to a JSON-safe plain object.
   * 学習済み森をJSON化可能なプレーンオブジェクトへ変換する。
   */
  toJSON(): SerializedForest {
    assertFitted(this.fitted);
    return {
      version: SERIALIZATION_VERSION,
      options: this.options,
      sampleSizeUsed: this.sampleSizeUsed,
      threshold: this.threshold,
      trees: this.trees,
    };
  }

  /**
   * Reconstructs a fitted forest previously produced by {@link toJSON}.
   * {@link toJSON} が出力した学習済み森を復元する。
   */
  static fromJSON(json: SerializedForest): IsolationForest {
    const forest = new IsolationForest(json.options);
    forest.trees = json.trees;
    forest.sampleSizeUsed = json.sampleSizeUsed;
    forest.threshold = json.threshold;
    forest.fitted = true;
    return forest;
  }

  /**
   * `"auto"` contamination uses a fixed default threshold. Otherwise, the
   * threshold is the training-data score quantile matching `contamination`,
   * so that fraction of the training set would be flagged as anomalies.
   *
   * contaminationが `"auto"` の場合は固定デフォルト閾値を使用。それ以外は
   * `contamination` に対応する学習データのスコア分位点を閾値とし、その割合が
   * 異常判定されるようにする。
   */
  private resolveThreshold(data: number[][]): number {
    if (this.options.contamination === "auto") {
      return DEFAULT_THRESHOLD;
    }
    return quantileScoreThreshold(this.score(data), this.options.contamination);
  }
}
