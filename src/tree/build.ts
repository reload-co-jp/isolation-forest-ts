import type { RandomFn } from "../random";
import type { ITreeNode } from "../types";

/**
 * Splittable feature indices: those with more than one distinct value in `data`.
 * A feature that is constant across every row can never separate points, so
 * offering it as a split candidate would only waste a random draw.
 *
 * 分岐可能な特徴量インデックス。`data` 内で値が2種類以上あるもののみ対象。
 * 全行で値が同一の特徴量は分割に使えないため、候補に含めても乱数選択の
 * 無駄になるだけである。
 */
function findSplittableFeatures(data: readonly number[][], featureIndices: readonly number[]): number[] {
  return featureIndices.filter((featureIndex) => {
    let min = Infinity;
    let max = -Infinity;
    for (const row of data) {
      const value = row[featureIndex];
      if (value < min) min = value;
      if (value > max) max = value;
    }
    return min !== max;
  });
}

/**
 * Recursively builds one isolation tree (an "iTree") from a subsample of the
 * training data. This is the core of the "training" half of the algorithm —
 * see the "Scoring" counterpart in {@link ../tree/pathLength}.
 *
 * Each recursive call does four things:
 *   1. Check the stopping conditions (height limit reached, or the subset
 *      can no longer be split) — if so, create a leaf ("external node").
 *   2. Pick one feature at random, among those that still vary in `data`.
 *   3. Pick a split threshold at random between that feature's min and max.
 *   4. Partition `data` into a left/right half and recurse on each.
 *
 * Because both the feature and the threshold are chosen randomly rather than
 * to optimize any criterion, points sitting alone in sparse regions of the
 * feature space tend to get isolated (reach a leaf) in very few splits —
 * this is precisely what makes the resulting path length a useful anomaly
 * signal, with no need for labeled data or distance computations.
 *
 * 学習データのサブサンプルから1本の分離木("iTree")を再帰的に構築する。
 * アルゴリズムの「学習」フェーズの中核。「スコアリング」フェーズ側は
 * {@link ../tree/pathLength} を参照。
 *
 * 各再帰呼び出しは以下4手順:
 *   1. 停止条件確認(高さ上限到達、またはこれ以上分割不能) → 該当なら
 *      葉ノード(外部ノード)を作成。
 *   2. `data` 内でまだ値にばらつきがある特徴量から1つを無作為選択。
 *   3. その特徴量の最小値〜最大値間から分割閾値を無作為選択。
 *   4. `data` を左右に分割し、それぞれを再帰処理。
 *
 * 特徴量・閾値とも何らかの基準を最適化せず無作為に選ぶため、特徴空間の
 * 疎な領域に孤立する点はごく少ない分割回数で分離(葉に到達)されやすい。
 * これがパス長を異常シグナルとして機能させる仕組みであり、ラベル付き
 * データや距離計算を必要としない。
 */
export function buildTree(
  data: number[][],
  currentHeight: number,
  heightLimit: number,
  featureIndices: readonly number[],
  rand: RandomFn,
): ITreeNode {
  // Step 1: stop and create a leaf once the subsample is too small/uniform
  // to keep splitting, or once the tree has grown as deep as a balanced
  // binary tree over the sample would (heightLimit).
  if (currentHeight >= heightLimit || data.length <= 1) {
    return { type: "external", size: data.length };
  }

  const splittableFeatures = findSplittableFeatures(data, featureIndices);
  if (splittableFeatures.length === 0) {
    return { type: "external", size: data.length };
  }

  // Step 2: pick the splitting feature uniformly at random.
  const splitFeature = splittableFeatures[Math.floor(rand() * splittableFeatures.length)];

  // Step 3: pick the split threshold uniformly at random within the
  // feature's observed range in this subsample.
  let min = Infinity;
  let max = -Infinity;
  for (const row of data) {
    const value = row[splitFeature];
    if (value < min) min = value;
    if (value > max) max = value;
  }
  const splitValue = min + rand() * (max - min);

  // Step 4: partition the subsample and recurse on each half.
  const left: number[][] = [];
  const right: number[][] = [];
  for (const row of data) {
    (row[splitFeature] < splitValue ? left : right).push(row);
  }

  return {
    type: "internal",
    splitFeature,
    splitValue,
    left: buildTree(left, currentHeight + 1, heightLimit, featureIndices, rand),
    right: buildTree(right, currentHeight + 1, heightLimit, featureIndices, rand),
  };
}
