# Models Registry — Day 75 FraudPattern Sandbox

Direktori ini menyimpan artefak model terverifikasi hasil eksekusi Kaggle (`notebooks/day75_fraudpattern_sandbox.ipynb`).

| File | Deskripsi | Peran di Produksi Lokal |
| :--- | :--- | :--- |
| `fraud_pattern_sandbox.onnx` | Champion `rf_classifier` (`IR=10`, `Opset=17`, input `tx_features` `[batch, 32]`) | **Aktif (ONNX Runtime CPU)** |
| `feature_scaler.joblib` | `RobustScaler` (train-only) + daftar 32 fitur & `optimal_threshold = 0.375` | **Aktif (Preprocessing)** |
| `isolation_forest.joblib` | Komparator anomali unsupervised (`IsolationForest`, 150 trees) | **Aktif (Dual-Engine Comparator)** |
| `sample_transactions.json` | 6 transaksi uji nyata (3 normal + 3 fraud) untuk demo Sandbox | **Aktif (Demo Samples)** |
| `model_metadata.json` | Metadata champion, metrik test, top-10 fitur, dan validasi ONNX | **Aktif (Metadata)** |
| `rf_classifier.joblib` | Checkpoint scikit-learn Random Forest | Arsip eksperimen |
| `logreg_balanced.joblib` | Checkpoint pembanding Logistic Regression | Arsip eksperimen |
| `mlp_pytorch.pt` | State dict pembanding PyTorch Weighted MLP | Arsip eksperimen |

## Verifikasi Integritas (SHA-256)
Seluruh checksum SHA-256 tercatat pada [`../reports/artifact_manifest.json`](../reports/artifact_manifest.json) (`24/24` terverifikasi). Inferensi tanpa training ulang dijalankan melalui `backend/` atau `scripts/triage_transactions.py`.
