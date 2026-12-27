# Limitations & Claim Boundaries

1. **Human-in-the-Loop Only:** Designed for analyst triage prioritization, not autonomous blocking.
2. **Anonymized PCA Features (`V1..V28`):** Lacks raw merchant/device/geo attributes; real-world payment systems require custom feature engineering.
3. **Low Unsupervised PR-AUC (`0.0300`):** `IsolationForest` serves strictly as a secondary anomaly comparator.
4. **Scikit-Learn Pinning:** `feature_scaler.joblib` & `isolation_forest.joblib` require `scikit-learn==1.6.1`.
