# Model Card — FraudPattern Sandbox (`rf_classifier` ONNX)

* **Intended Use:** Prioritize anomalous transactions into a human review queue for risk operations analysts.
* **Out-of-Scope Use:** Autonomous card blocking without human verification or legal accusation.
* **Architecture:** `RandomForestClassifier` (160 trees, `max_depth=12`, `min_samples_leaf=2`, `class_weight="balanced_subsample"`), exported to `models/fraud_pattern_sandbox.onnx` (`IR=10`, `Opset=17`).
* **Held-Out Test (`n = 42,560`):** PR-AUC `0.7689` (95% CI `0.6654–0.8775`), ROC-AUC `0.9746`, F1 `0.7879`.
