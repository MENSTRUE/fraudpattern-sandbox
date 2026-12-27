# Notebooks — Day 75 FraudPattern Sandbox

* **`day75_fraudpattern_sandbox.ipynb`**: Notebook eksperimen lengkap yang dijalankan di Kaggle (Python 3.13.16, PyTorch 2.11.0+cu130, `SEED=42`).
* **Alur Eksekusi:**
  1. Audit `ulb_creditcard_fraud.csv` (`284.807` baris) dan `openml_german_credit_risk_31.csv` (`1.000` baris).
  2. Ekstraksi `LogAmount`, `Time_sin`, `Time_cos` (32 fitur), deduplikasi MD5 penuh (`283.726` unik), dan *strict chronological split* 70/15/15 (`0` overlap).
  3. `RobustScaler` train-only & perbandingan 5 model/baseline pada `val` (PR-AUC), penguncian champion `rf_classifier` (`thr = 0.375`).
  4. Evaluasi held-out test (`n=42.560`, PR-AUC `0.7689`, ROC-AUC `0.9746`, F1 `0.7879`), ekspor ONNX CPU (`0.0167 ms`, `1.86e-9`), dan pembuatan `day75_fraudpattern_sandbox_artifacts.zip`.
