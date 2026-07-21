# isolation-forest-ts

TypeScript/Node.js implementation of the Isolation Forest algorithm for unsupervised anomaly detection.

## Overview

Isolation Forest (Liu, Ting & Zhou, 2008) detects anomalies by isolating observations through random recursive partitioning. Anomalies require fewer partitions to isolate than normal points, since they lie in sparse regions of the feature space. This yields an anomaly score without needing labeled data or distance/density computation, giving near-linear time complexity and low memory usage.

## Algorithm

### Training (`fit`)

1. Build `nEstimators` isolation trees (`iTrees`), each from a random subsample of size `sampleSize` drawn (without replacement) from the training set.
2. Each tree is built recursively:
   - If the subsample has ≤ 1 point, or the current depth reaches `heightLimit` (`ceil(log2(sampleSize))`), create an external (leaf) node storing the count of points it holds.
   - Otherwise, pick a feature uniformly at random, then pick a split value uniformly at random between the min and max of that feature within the current subsample.
   - Partition points into left (`< splitValue`) and right (`>= splitValue`) subsets and recurse.
3. Store the resulting forest of trees.

### Scoring (`score` / `predict`)

For a point `x`:

1. For each tree, compute the path length `h(x)` — the number of edges traversed from the root to the external node containing `x`, plus an adjustment `c(size)` for the leaf's remaining point count (average path length of an unsuccessful BST search), to account for leaves that were not fully split down to size 1.
2. Average `h(x)` across all trees: `E[h(x)]`.
3. Compute the anomaly score:

   ```
   s(x, n) = 2 ^ ( -E[h(x)] / c(n) )
   ```

   where `n = sampleSize` and `c(n)` is the average path length normalization term:

   ```
   c(n) = 2 * H(n - 1) - (2 * (n - 1) / n)     for n > 1
   c(n) = 1                                     for n == 1
   c(n) = 0                                     for n <= 0
   H(i) = ln(i) + Euler-Mascheroni constant (≈ 0.5772156649)
   ```

4. Interpretation of `s`:
   - `s` close to `1` → anomaly
   - `s` close to `0` → normal point
   - `s` around `0.5` → no distinct anomaly in the whole sample

## Installation

```bash
pnpm add isolation-forest-ts
```

## API

### `class IsolationForest`

```ts
new IsolationForest(options?: IsolationForestOptions)
```

#### `IsolationForestOptions`

| Option        | Type     | Default              | Description                                                        |
|---------------|----------|----------------------|----------------------------------------------------------------------|
| `nEstimators` | `number` | `100`                | Number of isolation trees to build.                                 |
| `sampleSize`  | `number` | `min(256, n)`         | Number of points sampled (without replacement) to build each tree.  |
| `contamination` | `number` | `"auto"`            | Expected proportion of anomalies in the data, used to derive the decision threshold on scores. |
| `maxFeatures` | `number` | `1.0`                | Fraction (0–1] of features to consider per tree (feature bagging).  |
| `randomSeed`  | `number` | `undefined` (random)  | Seed for the internal PRNG, for reproducible results.                |

#### Methods

```ts
fit(data: number[][]): this
```
Builds the forest from an array of feature vectors (all vectors must have the same length).

```ts
score(data: number[][]): number[]
```
Returns anomaly scores (`0`–`1`) for each input vector, per the formula above.

```ts
predict(data: number[][]): (1 | -1)[]
```
Returns `-1` for anomalies and `1` for normal points, using the `contamination`-derived threshold (or a fixed default threshold of `0.6` when `contamination` is not set).

```ts
decisionFunction(data: number[][]): number[]
```
Returns `threshold - score` for each point: positive values indicate normal points, negative values indicate anomalies (scikit-learn-compatible convention).

```ts
toJSON(): SerializedForest
static fromJSON(json: SerializedForest): IsolationForest
```
Serialize/deserialize a trained forest (e.g. for persistence or transfer to a worker/service).

### Types

```ts
interface IsolationForestOptions {
  nEstimators?: number;
  sampleSize?: number;
  contamination?: number | "auto";
  maxFeatures?: number;
  randomSeed?: number;
}

type SerializedForest = {
  version: string;
  options: ResolvedOptions;
  sampleSizeUsed: number; // sample size actually used to build the trees, min(options.sampleSize, n)
  threshold: number;      // anomaly-score threshold used by predict()
  trees: ITreeNode[];
};

type ITreeNode =
  | { type: "internal"; splitFeature: number; splitValue: number; left: ITreeNode; right: ITreeNode }
  | { type: "external"; size: number };
```

## Usage

```ts
import { IsolationForest } from "isolation-forest-ts";

const data: number[][] = [
  [1.0, 2.0],
  [1.1, 2.1],
  [0.9, 1.9],
  [50.0, 50.0], // outlier
];

const forest = new IsolationForest({ nEstimators: 100, sampleSize: 256, contamination: 0.1 });
forest.fit(data);

const scores = forest.score(data);       // e.g. [0.42, 0.41, 0.43, 0.82]
const labels = forest.predict(data);     // e.g. [1, 1, 1, -1]
```

## Complexity

- Training: `O(nEstimators * sampleSize * log(sampleSize))`
- Scoring: `O(nEstimators * log(sampleSize))` per point
- Memory: `O(nEstimators * sampleSize)`

## References

- Liu, F. T., Ting, K. M., & Zhou, Z.-H. (2008). *Isolation Forest*. IEEE ICDM.
- Liu, F. T., Ting, K. M., & Zhou, Z.-H. (2012). *Isolation-based Anomaly Detection*. ACM TKDD.

## License

ISC
