# Methodology & Zero-Leakage Chronological Pipeline

1. **Feature Engineering:** Adds `LogAmount = log1p(Amount)` and cyclical `Time_sin` / `Time_cos` (`Time % 86400`) alongside `V1..V28` and `Amount` (`32` features).
2. **MD5 Deduplication + Strict Chronological Split (70/15/15):** Removes `1,081` exact duplicates before time-ordered splitting (`train: 198,608`, `val: 42,558`, `test: 42,560`, `cross_split_md5_overlap = 0`).
3. **Train-Only Robust Scaling:** `RobustScaler` fit strictly on `train`.
4. **Dual-Engine Design:** Combines ONNX supervised `rf_classifier` with unsupervised `IsolationForest` for analyst context.
