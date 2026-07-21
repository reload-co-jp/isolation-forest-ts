import { DEFAULT_THRESHOLD, SERIALIZATION_VERSION } from "./constants";
import { computePathLength, buildTree } from "./iTree";
import { averagePathLengthNormalization } from "./normalization";
import { resolveOptions } from "./options";
import { createRandom } from "./random";
import { sampleFeatureIndices, sampleRows } from "./sampling";
import { quantileScoreThreshold } from "./thresholds";
import type { IsolationForestOptions, ITreeNode, ResolvedOptions, SerializedForest } from "./types";
import { assertFitted, validateTrainingData } from "./validation";

/**
 * Isolation Forest anomaly detector (Liu, Ting & Zhou, 2008).
 *
 * Anomalies are isolated by fewer random splits than normal points, so the
 * average path length to a point's leaf across many random trees serves as
 * an anomaly score without requiring labeled data or distance computation.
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

  /** Builds the forest from an array of equal-length feature vectors. */
  fit(data: number[][]): this {
    validateTrainingData(data);

    const rand = createRandom(this.options.randomSeed);
    const numFeatures = data[0].length;
    this.sampleSizeUsed = Math.min(this.options.sampleSize, data.length);

    // Trees stop splitting once their expected depth matches a full binary
    // tree over the sample (log2 of the sample size), per Liu et al.
    const heightLimit = Math.ceil(Math.log2(Math.max(this.sampleSizeUsed, 2)));

    this.trees = Array.from({ length: this.options.nEstimators }, () => {
      const sample = sampleRows(data, this.sampleSizeUsed, rand);
      const featureIndices = sampleFeatureIndices(numFeatures, this.options.maxFeatures, rand);
      return buildTree(sample, 0, heightLimit, featureIndices, rand);
    });

    this.fitted = true;
    this.threshold = this.resolveThreshold(data);
    return this;
  }

  /**
   * Anomaly scores in [0, 1] for each input vector: values near 1 indicate
   * anomalies, values near 0 indicate normal points, ~0.5 indicates no
   * distinct anomalies in the sample.
   */
  score(data: number[][]): number[] {
    assertFitted(this.fitted);
    const normalization = averagePathLengthNormalization(this.sampleSizeUsed);

    return data.map((point) => {
      const totalPathLength = this.trees.reduce((sum, tree) => sum + computePathLength(point, tree, 0), 0);
      const averagePathLength = totalPathLength / this.trees.length;
      return Math.pow(2, -averagePathLength / normalization);
    });
  }

  /** Labels each input vector: -1 for anomalies, 1 for normal points. */
  predict(data: number[][]): (1 | -1)[] {
    return this.score(data).map((s) => (s >= this.threshold ? -1 : 1));
  }

  /** scikit-learn-style decision function: positive = normal, negative = anomaly. */
  decisionFunction(data: number[][]): number[] {
    return this.score(data).map((s) => this.threshold - s);
  }

  /** Serializes the fitted forest to a JSON-safe plain object. */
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

  /** Reconstructs a fitted forest previously produced by {@link toJSON}. */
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
   */
  private resolveThreshold(data: number[][]): number {
    if (this.options.contamination === "auto") {
      return DEFAULT_THRESHOLD;
    }
    return quantileScoreThreshold(this.score(data), this.options.contamination);
  }
}
