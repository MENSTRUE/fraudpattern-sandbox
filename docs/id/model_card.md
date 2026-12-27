# Model Card — FraudPattern Sandbox (`rf_classifier` ONNX)

* **Intended Use:** Memprioritaskan transaksi keuangan mencurigakan ke *human review queue* agar analis risiko fokus pada transaksi paling berisiko.
* **Out-of-Scope Use:** Pemblokiran kartu otomatis tanpa tinjauan manusia atau tuduhan hukum otomatis.
* **Arsitektur:** `RandomForestClassifier` (160 pohon, `max_depth=12`, `min_samples_leaf=2`, `class_weight="balanced_subsample"`), diekspor ke `models/fraud_pattern_sandbox.onnx` (`IR=10`, `Opset=17`).
* **Performa Held-Out Test (`n = 42.560`):** PR-AUC `0.7689` (95% CI `0.6654–0.8775`), ROC-AUC `0.9746`, F1 `0.7879` (Precision `82.98%`, Recall `75.00%`).
