# Metodologi & Zero-Leakage Chronological Pipeline

1. **Feature Engineering:** Menambahkan `LogAmount = log1p(Amount)` serta fitur waktu siklis `Time_sin` dan `Time_cos` (`Time % 86400`) di atas `V1..V28` & `Amount` (`32` fitur).
2. **Deduplikasi MD5 + Strict Chronological Split (70/15/15):** `1.081` duplikat persis dibuang sebelum pemisahan urutan waktu (`train: 198.608`, `val: 42.558`, `test: 42.560`, `cross_split_md5_overlap = 0`).
3. **Train-Only Robust Scaling:** `RobustScaler` di-`fit` eksklusif pada split `train` untuk menahan *outlier* nominal ekstrem.
4. **Dual-Engine Design:** Champion supervised `rf_classifier` (ONNX CPU) dipadukan dengan komparator unsupervised `IsolationForest` untuk memberi konteks anomali tambahan bagi analis.
