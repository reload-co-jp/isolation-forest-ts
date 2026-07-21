/**
 * Ensures `fit()` receives a non-empty array of equal-length numeric vectors.
 * `fit()` への入力が空でなく、全ベクトル長が揃っていることを検証する。
 */
export function validateTrainingData(data: number[][]): void {
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error("IsolationForest.fit() requires a non-empty array of feature vectors.");
  }

  const featureCount = data[0].length;
  for (const row of data) {
    if (!Array.isArray(row) || row.length !== featureCount) {
      throw new Error("All feature vectors passed to IsolationForest must have the same length.");
    }
  }
}

/**
 * Guards score()/predict()/toJSON() against being called before fit().
 * `fit()` 実行前に score()/predict()/toJSON() が呼ばれるのを防ぐ。
 */
export function assertFitted(fitted: boolean): void {
  if (!fitted) {
    throw new Error("IsolationForest must be fitted with fit() before this operation.");
  }
}
