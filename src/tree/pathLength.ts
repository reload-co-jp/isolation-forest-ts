import { averagePathLengthNormalization } from "../normalization";
import type { ITreeNode } from "../types";

/**
 * Path length h(x) of a single point through a single tree: this is the
 * "scoring" counterpart to building the tree — see {@link ../tree/build}.
 *
 * It walks from the root down to the leaf that `point` lands in, counting
 * one edge per step (`currentHeight`), then adds a correction term
 * `c(leaf.size)` for points that share a leaf instead of being isolated all
 * the way down to a single point (e.g. because the height limit was
 * reached first). Anomalies tend to reach a leaf in very few edges, so a
 * short h(x) — averaged across all trees in the forest — is the signal
 * that ultimately drives the anomaly score.
 *
 * 1本の木における1点のパス長 h(x)。木構築(学習)の対になる「スコアリング」
 * 側の処理 — 木構築側は {@link ../tree/build} を参照。
 *
 * ルートから `point` が到達する葉まで辿り、1手あたり1辺をカウント
 * (`currentHeight`)。さらに、(高さ上限到達などにより)1点まで分離しきれず
 * 他の点と葉を共有する場合の補正項 `c(leaf.size)` を加える。異常値はごく
 * 少ない辺数で葉に到達する傾向があり、森内の全木で平均した短い h(x) が
 * 最終的な異常スコアを決める信号となる。
 */
export function computePathLength(point: readonly number[], node: ITreeNode, currentHeight: number): number {
  if (node.type === "external") {
    return currentHeight + averagePathLengthNormalization(node.size);
  }
  const branch = point[node.splitFeature] < node.splitValue ? node.left : node.right;
  return computePathLength(point, branch, currentHeight + 1);
}
