# Held-Out Test Evaluation & Error Analysis

* **Test Set:** `42,560` chronological transactions (`42,508` normal / `52` fraud, `0.1222%`).
* **Metrics:** PR-AUC `0.7689` (95% CI `0.6654–0.8775`), ROC-AUC `0.9746`, F1 `0.7879`.
* **Per-Class:** `normal` (F1 `0.9998`) and `fraud_review` (Precision `82.98%`, Recall `75.00%`, F1 `78.79%`).
* **ONNX CPU Parity:** `max_abs_diff = 1.86e-9`, median CPU latency **`0.0167 ms`**.
