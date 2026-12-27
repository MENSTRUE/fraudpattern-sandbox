# Day 75 — FraudPattern Sandbox: Transaction Anomaly & Fraud Review Queue Engine (ONNX CPU)

> **100 Days of Projects (Day 75/100)** · **Repository:** `https://github.com/MENSTRUE/fraudpattern-sandbox`  
> **Dokumentasi Lengkap:** [Bahasa Indonesia (`docs/id/`)](docs/id/README.md) · [English (`docs/en/`)](docs/en/README.md)

[![ONNX Runtime](https://img.shields.io/badge/ONNX%20Runtime-CPU%20IR10%20Opset17-f59e0b)](#7-model-artifacts-onnx-cpu--checksum)
[![Pytest](https://img.shields.io/badge/Backend%20Pytest-5%2F5%20Passed-10b981)](#9-instalasi-cara-menjalankan--pengujian-windows-powershell)
[![License: MIT](https://img.shields.io/badge/License-MIT-38bdf8)](LICENSE)

---

## 1. Identitas Proyek & Executive Summary

**FraudPattern Sandbox** adalah mesin deteksi anomali transaksi dan prioritisasi *human review queue* di tengah ketimpangan kelas ekstrem (~`0.17%` fraud) berbasis **Dual-Engine Scoring** (**ONNX Runtime CPU** `rf_classifier` + komparator unsupervised `IsolationForest`), dilengkapi **FastAPI Backend**, **SOC Risk Ops Triage Console (React/TypeScript)**, **5 automated tests (`pytest`)**, serta **CLI lokal**.

* **Masalah Nyata:** Transaksi keuangan yang menyimpang perlu diprioritaskan ke *human review queue* secara cepat—bukan langsung dituduh *fraud* tanpa bukti—agar tim *finance / risk ops* fokus pada transaksi paling berisiko di tengah ratusan ribu transaksi normal.
* **Champion Model:** `rf_classifier` (`RandomForestClassifier(n_estimators=160, max_depth=12, min_samples_leaf=2, class_weight="balanced_subsample")`) — dipilih murni pada split **Validation** (`PR-AUC = 0.8642`, `ROC-AUC = 0.9763`, `F1 = 0.8776` pada `optimal_threshold = 0.375`), mengungguli PyTorch Weighted MLP, Logistic Regression, Isolation Forest, dan Majority Baseline.
* **Held-Out Test (`n = 42.560` transaksi kronologis, `thr = 0.375`):** **PR-AUC = `0.7689`** (95% Bootstrap CI `0.6654 – 0.8775`), **ROC-AUC = `0.9746`**, **F1 (`fraud_review`) = `0.7879`** (Precision `82.98%`, Recall `75.00%` pada `52` kasus fraud).
* **Zero-Leakage Chronological Audit:** Deduplikasi MD5 penuh atas 32 fitur dilakukan **sebelum** pembagian ketat berbasis urutan waktu (`Time`) 70/15/15 (`train: 198.608` | `val: 42.558` | `test: 42.560`, **`cross_split_md5_overlap = 0`**), serta `RobustScaler` di-`fit` eksklusif pada split `train`.
* **ONNX CPU Parity:** `models/fraud_pattern_sandbox.onnx` (`IR=10`, `Opset=17`), `max_abs_diff = 1.86e-9` (`passed: true`), median latensi CPU **`0.0167 ms`**.

![FraudPattern Sandbox — SOC Risk Ops Triage Console](assets/screenshots/Screenshot%202026-12-27%20182927.png)
*Tangkapan layar aktual aplikasi live (`http://localhost:5173`) terhubung ke FastAPI ONNX CPU (`http://127.0.0.1:8000`): antrean 6 transaksi uji diurutkan dalam `10.37 ms` (`3` CRITICAL teratas vs `3` CLEAR), menampilkan perbandingan dual-engine (`ONNX Supervised 98.71%` vs `IsolationForest 44.52%`), disposisi analis (`Confirm` / `Clear FP` / `Escalate`), Top-8 *Robust-Scaled Feature Deviations* (`V27`, `V28`, `V14`, `V17`), serta *Live Pattern Perturbation Sandbox*.*

---

## 2. Problem Statement, Target Users & Objectives

### Real-World Problem Statement
Pada sistem pembayaran kartu kredit atau dompet digital, proporsi transaksi *fraud* sangat kecil (< `0.2%`). Pemblokiran otomatis yang terlalu agresif merugikan nasabah sah (*false positive*), sedangkan pemeriksaan manual tanpa peringkat risiko mustahil dilakukan. Diperlukan mesin *triage* yang menyaring dan mengurutkan transaksi anomali ke antrean analis manusia secara transparan.

### Target Users & Use Cases
1. **Risk Ops / Fraud Analyst:** Meninjau antrean transaksi berisiko tertinggi (*Prioritized Human Review Queue*), membandingkan skor supervised vs unsupervised, memberi disposisi (`CONFIRMED_FRAUD`, `FALSE_POSITIVE`, `ESCALATED`), menguji sensitivitas lewat *Live Pattern Perturbation Sandbox*, dan mengekspor antrean CSV.
2. **Developer / Risk Engineer:** Mengintegrasikan endpoint REST `/api/v1/score`, `/api/v1/triage-csv`, atau CLI `scripts/triage_transactions.py` ke pipeline kontrol transaksi tanpa ketergantungan GPU.
3. **Researcher / Reviewer:** Mengaudit deduplikasi MD5 + *chronological split*, evaluasi *extreme class imbalance* berbasis PR-AUC, serta paritas numerik ONNX CPU (`1.86e-9`).

### Objectives, Scope & Non-Goals
* **In-Scope:** Penilaian risiko anomali/fraud dari 32 fitur (`V1..V28`, `Amount`, `LogAmount`, `Time_sin`, `Time_cos`), perbandingan *dual-engine* (`rf_classifier` ONNX + `IsolationForest`), kontrol *Review Threshold* (`5%–95%`), inspeksi deviasi fitur ter-skala, dan *batch CSV triage* hingga 1.000 transaksi.
* **Non-Goals:** Bukan sistem *auto-blocking* kartu secara otonom tanpa verifikasi manusia, tidak memproses data *streaming* Kafka real-time, dan tidak menyimpan data kartu/PII ke database.

---

## 3. Before–Now–Next & Status Implementasi

| Fase | Status | Ringkasan |
| :--- | :--- | :--- |
| **Before** | Selesai | Pemeriksaan transaksi mencurigakan berbasis aturan statis; eksperimen di Kaggle membandingkan 5 model/baseline (`baseline_majority`, `isolation_forest`, `logreg_balanced`, `rf_classifier`, `mlp_pytorch`). |
| **Now** | **Terverifikasi** | Pipeline Kaggle zero-leakage selesai (`Test PR-AUC 0.7689`, `ROC-AUC 0.9746`, `F1 0.7879`), ONNX CPU tervalidasi (`0.0167 ms`), Backend FastAPI (`5/5 pytest passed`), SOC Risk Ops Frontend (`npm run build` sukses + live screenshot), CLI lokal, dan dokumentasi bilingual lengkap. |
| **Next** | Direncanakan | Kalibrasi probabilitas (*Isotonic / Platt*), integrasi *feature velocity* (frekuensi transaksi per kartu/jam), *feedback loop* dari disposisi analis ke retraining berkala, serta deployment Docker Compose. |

### Matriks Kematangan Fitur
* ✅ **Berjalan & Teruji:** Inferensi ONNX CPU dual-engine (`samples`, `score`, `triage-csv`), `GET /health`, `GET /api/v1/metrics`, UI Carbon/Zinc SOC Console (Review Queue + Human Disposition + Top-8 Deviations + Perturbation Sandbox + Export CSV), `pytest` (5/5), `vite build`, CLI `scripts/triage_transactions.py`.
* ⏳ **Belum Diuji di Lingkungan Produksi:** Evaluasi pada data transaksi non-PCA (*raw merchant/device features*), *load testing* ribuan TPS, dan deployment cloud publik.
* 📋 **Direncanakan:** Persistensi disposisi analis ke database, autentikasi RBAC analis, dan CI/CD GitHub Actions.

---

## 4. Arsitektur Sistem & Alur Inferensi

```mermaid
flowchart LR
  A[Transaction Table / CSV] --> B[React + TS SOC Triage Console :5173]
  B -->|REST JSON / Multipart CSV| C[FastAPI Backend :8000]
  C --> D[LogAmount + Cyclical Time + RobustScaler -> 32 Features]
  D --> E[ONNX Runtime CPU: fraud_pattern_sandbox.onnx + IsolationForest]
  E --> F[Prioritized Review Queue + Top-8 Feature Deviations + Perturbation]
```

Lihat juga diagram pipeline sumber di [`assets/diagrams/inference_pipeline.mmd`](assets/diagrams/inference_pipeline.mmd) dan detail arsitektur di [`docs/id/architecture.md`](docs/id/architecture.md).

---

## 5. Dataset Sources, Provenance & Audit (Sumber Hulu Asli)

Dataset mentah **tidak disimpan** di dalam repository Git ini sesuai standar kebersihan repo. Seluruh sumber hulu asli dapat diperoleh ulang langsung dari penyedia resminya:

| File Input | Peran | Sumber Hulu Asli | Lisensi | Volume |
| :--- | :--- | :--- | :--- | ---: |
| `ulb_creditcard_fraud.csv` | **Korpus Utama** (Training / Validation / Test) | [ULB Machine Learning Group — Credit Card Fraud Detection](https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud) (Worldline & MLG-ULB) | **DbCL v1.0** | 284.807 baris (`492` fraud) |
| `openml_german_credit_risk_31.csv` | Korpus Sekunder Teraudit (`auxiliary_sources_audit.json`, tidak dicampur ke training) | [OpenML #31 — German Credit](https://www.openml.org/d/31) (hulu: [UCI Statlog German Credit ID 144](https://archive.ics.uci.edu/dataset/144/statlog+german+credit+data)) | **CC BY 4.0** | 1.000 baris |

### Pembersihan, Deduplikasi MD5 & Chronological Split (70/15/15)
* **Feature Engineering Tanpa Leakage:** `LogAmount = log1p(Amount)`, `Time_sin` & `Time_cos` (siklus 24 jam dari `Time % 86400`), ditambah `V1..V28` & `Amount` → **`32` fitur**.
* **Zero-Leakage MD5 Deduplication + Strict Chronological Split (`SEED = 42`):** `1.081` baris fitur duplikat dihapus sebelum split kronologis berdasarkan `Time` → **`283.726` transaksi unik**:
  * `train`: **198.608** transaksi (`366` fraud, `0.1843%`)
  * `val`: **42.558** transaksi (`55` fraud, `0.1292%`)
  * `test`: **42.560** transaksi (`52` fraud, `0.1222%`)
  * **`cross_split_md5_overlap`: `0`** (`verified_disjoint: true` pada [`reports/leakage_audit.json`](reports/leakage_audit.json)).

![Dataset Overview](assets/plots/01_dataset_overview.png)
*Distribusi densitas `log1p(Amount)` antara transaksi normal vs fraud (kiri) dan sebaran jumlah kasus fraud pada split kronologis `train / val / test` (kanan).*

---

## 6. Metodologi, Eksperimen & Evaluasi

### Perbandingan 5 Model & Baseline pada Validation Split (`n = 42.558` transaksi)
`RobustScaler` di-`fit` **hanya pada split `train`**. Champion dikunci murni pada **Validation PR-AUC (Average Precision) tertinggi** (metrik standar *extreme class imbalance*, tie-breaker: `roc_auc`), dengan *review threshold* dikalibrasi pada `val`.

| Model | Trainable | Val PR-AUC | Val ROC-AUC | Val F1 | Precision | Recall | Opt. Thr | Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **`rf_classifier`** | Ya | **0.8642** | 0.9763 | **0.8776** | 1.0000 | 0.7818 | **0.375** | **Champion (Locked on Val)** |
| `mlp_pytorch` | Ya | 0.8610 | **0.9825** | 0.8235 | 0.8936 | 0.7636 | 0.950 | Pembanding Neural |
| `logreg_balanced` | Ya | 0.8413 | 0.9819 | 0.7748 | 0.7679 | 0.7818 | 0.99996 | Pembanding Linear |
| `isolation_forest` | Ya | 0.0300 | 0.9484 | 0.0788 | 0.0448 | 0.3273 | 0.4187 | Komparator Unsupervised |
| `baseline_majority` | Tidak | 0.0013 | 0.5000 | 0.0000 | 0.0000 | 0.0000 | 0.500 | Baseline Mayoritas |

![Learning Curves and Validation Comparison](assets/plots/02_learning_curves.png)
*Kurva training loss `mlp_pytorch` selama 16 epoch (kiri) dan perbandingan Validation PR-AUC lintas 5 model/baseline (kanan).*

### Hasil Final Held-Out Test (`n = 42.560` transaksi, `thr = 0.375`, dievaluasi satu kali)
* **PR-AUC:** **`0.7689`** (95% Bootstrap CI: `0.6654 – 0.8775`)
* **ROC-AUC:** **`0.9746`** | **F1 (`fraud_review`):** **`0.7879`**
* **Per-Kelas (`reports/test_per_class_metrics.csv`):**
  * `normal` (`n = 42.508`): Precision `0.9997`, Recall `0.9998`, F1 `0.9998`
  * `fraud_review` (`n = 52`): Precision `0.8298`, Recall `0.7500`, F1 `0.7879`

![Held-Out Test Confusion Matrix and Top Anomaly Drivers](assets/plots/03_test_evaluation.png)
*Confusion matrix held-out test pada threshold optimal `0.375` (kiri) dan Top-10 fitur pendorong deteksi anomali/fraud pada `rf_classifier` (kanan).*

---

## 7. Model Artifacts, ONNX CPU & Checksum

Seluruh artefak tersimpan di `models/` & `reports/` dengan verifikasi SHA-256 pada [`reports/artifact_manifest.json`](reports/artifact_manifest.json) (**`24/24` artefak terverifikasi 100%**).

* **Model ONNX:** `models/fraud_pattern_sandbox.onnx` (`IR=10`, `Opset=17`, input `tx_features` `float32[batch, 32]`).
* **Scaler, Comparator & Samples:** `models/feature_scaler.joblib` (`RobustScaler`, memerlukan `scikit-learn==1.6.1`), `models/isolation_forest.joblib` (komparator unsupervised), `models/sample_transactions.json` (6 transaksi uji: 3 normal + 3 fraud), `models/model_metadata.json`.
* **Validasi Paritas ONNX (`reports/onnx_validation.json`):** `max_abs_diff = 1.8626e-9` (`passed: true`), median latensi CPU **`0.0167 ms`**.

---

## 8. Struktur Repository Aktual

```text
fraudpattern-sandbox/
├── README.md
├── AGENTS.md
├── LICENSE
├── .gitignore
├── .env.example
├── notebooks/
│   ├── README.md
│   └── day75_fraudpattern_sandbox.ipynb
├── models/
│   ├── README.md
│   ├── fraud_pattern_sandbox.onnx
│   ├── feature_scaler.joblib
│   ├── isolation_forest.joblib
│   ├── rf_classifier.joblib
│   ├── logreg_balanced.joblib
│   ├── mlp_pytorch.pt
│   ├── sample_transactions.json
│   └── model_metadata.json
├── reports/
│   ├── README.md
│   ├── artifact_manifest.json
│   ├── auxiliary_sources_audit.json
│   ├── dataset_audit.json
│   ├── experiment_config.json
│   ├── history_mlp_pytorch.csv
│   ├── leakage_audit.json
│   ├── onnx_validation.json
│   ├── split_summary.csv
│   ├── test_errors_top.csv
│   ├── test_metrics.json
│   ├── test_per_class_metrics.csv
│   ├── validation_comparison.csv
│   └── validation_selection.json
├── assets/
│   ├── README.md
│   ├── plots/ (01_dataset_overview.png, 02_learning_curves.png, 03_test_evaluation.png)
│   ├── diagrams/ (inference_pipeline.mmd)
│   ├── screenshots/ (Screenshot 2026-12-27 182927.png)
│   └── examples/ (.gitkeep)
├── backend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── requirements.txt
│   ├── pytest.ini
│   ├── app/ (main.py, api/routes/, core/, inference/, schemas/, services/)
│   └── tests/test_api.py
├── frontend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── package.json
│   └── src/ (components/, pages/, hooks/, services/, types/, styles/)
├── scripts/
│   ├── README.md
│   └── triage_transactions.py
└── docs/
    ├── README.md
    ├── id/ (11 dokumen lengkap Bahasa Indonesia)
    └── en/ (11 dokumen lengkap English)
```

---

## 9. Instalasi, Cara Menjalankan & Pengujian (Windows PowerShell)

### Prasyarat
* Python **3.11** (teruji di Python 3.11.9) + `pip`
* Node.js **18+** & `npm`
* Tidak memerlukan GPU (100% CPU).

### Setup & Jalankan Tanpa Training Ulang
```powershell
git clone https://github.com/MENSTRUE/fraudpattern-sandbox.git
cd fraudpattern-sandbox

# 1. Backend Setup & Pytest (5/5 tests)
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m pytest -v

# 2. Jalankan Backend API (Terminal 1)
uvicorn app.main:app --reload --port 8000
```

```powershell
# 3. Frontend Setup & Dev Server (Terminal 2)
cd frontend
npm install
npm run build
npm run dev
```

### Triage Antrean via CLI (Tanpa Menjalankan Server)
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
cd ..
python scripts/triage_transactions.py --threshold 0.375
python scripts/triage_transactions.py --csv transactions.csv --out review_queue.csv --threshold 0.375
```

---

## 10. Claim Boundaries, Known Limitations & Security

* **Human-in-the-Loop (Bukan Tuduhan Otomatis):** Skor risiko digunakan untuk memprioritaskan antrean tinjauan analis manusia (*human review queue*), bukan vonis *fraud* otomatis tanpa investigasi.
* **Fitur PCA Teranonimisasi (`V1..V28`):** Dataset ULB hanya menyediakan komponen PCA anonim tanpa nama *merchant*, lokasi, atau *device ID*; penerapan di sistem pembayaran nyata memerlukan *feature engineering* domain spesifik.
* **Keterbatasan Unsupervised IsolationForest:** Pada ketimpangan ekstrem (`0.12%` fraud), `IsolationForest` memiliki PR-AUC rendah (`0.0300`) sehingga hanya dipakai sebagai sinyal pembanding anomali sekunder di samping champion supervised ONNX.
* **Prototipe Penelitian & Privasi:** Prototipe siap demo lokal (belum ada autentikasi analis atau penyimpanan database). CSV diproses 100% di memori CPU lokal dan tidak disimpan ke disk.

---

## 11. Navigasi Dokumentasi Lengkap & Lisensi

* **Panduan Agent:** [`AGENTS.md`](AGENTS.md) · [`backend/AGENTS.md`](backend/AGENTS.md) · [`frontend/AGENTS.md`](frontend/AGENTS.md)
* **Dokumentasi Komponen:** [`backend/README.md`](backend/README.md) · [`frontend/README.md`](frontend/README.md) · [`models/README.md`](models/README.md) · [`notebooks/README.md`](notebooks/README.md) · [`reports/README.md`](reports/README.md) · [`assets/README.md`](assets/README.md) · [`scripts/README.md`](scripts/README.md)
* **Dokumentasi Teknis Mendalam:** [`docs/id/README.md`](docs/id/README.md) (Bahasa Indonesia) · [`docs/en/README.md`](docs/en/README.md) (English)
* **Lisensi:** Kode proyek dirilis di bawah **[MIT License](LICENSE)**. Dataset hulu ULB Credit Card Fraud berlisensi **DbCL v1.0** dan OpenML #31 / UCI German Credit berlisensi **CC BY 4.0**.
