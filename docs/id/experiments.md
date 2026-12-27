# Desain Eksperimen & Pemilihan Champion

Lima model/baseline dibandingkan pada split **Validation (`n = 42.558`)** dengan penguncian **PR-AUC tertinggi** (tie-breaker: `roc_auc`):

| Model | Val PR-AUC | Val ROC-AUC | Val F1 | Precision | Recall | Opt. Thr |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`rf_classifier`** | **0.8642** | 0.9763 | **0.8776** | 1.0000 | 0.7818 | **0.375** |
| `mlp_pytorch` | 0.8610 | **0.9825** | 0.8235 | 0.8936 | 0.7636 | 0.950 |
| `logreg_balanced` | 0.8413 | 0.9819 | 0.7748 | 0.7679 | 0.7818 | 0.99996 |
| `isolation_forest` | 0.0300 | 0.9484 | 0.0788 | 0.0448 | 0.3273 | 0.4187 |
| `baseline_majority` | 0.0013 | 0.5000 | 0.0000 | 0.0000 | 0.0000 | 0.500 |

**Alasan Pemilihan:** `rf_classifier` menghasilkan PR-AUC (`0.8642`) dan F1 (`0.8776`) tertinggi pada validasi dengan presisi sangat tinggi serta paritas ONNX CPU mendekati eksak (`1.86e-9`, `0.0167 ms`).
