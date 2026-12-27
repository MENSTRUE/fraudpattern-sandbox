# AGENTS.md — Engineering Rules for AI Coding Agents (Day 75: FraudPattern Sandbox)

## 1. Project Context & Source-of-Truth Priority
Proyek ini adalah **Day 75/100 — FraudPattern Sandbox** (Transaction Anomaly & Fraud Review Queue Engine, ONNX CPU).
Urutan prioritas *source-of-truth*:
1. Artefak aktual hasil eksekusi (`models/model_metadata.json`, `reports/test_metrics.json`, `reports/leakage_audit.json`, `reports/onnx_validation.json`, `reports/artifact_manifest.json`).
2. Kode sumber aktual (`backend/app/`, `frontend/src/`, `scripts/`, `notebooks/day75_fraudpattern_sandbox.ipynb`).
3. Dokumentasi (`README.md`, `docs/id/`, `docs/en/`).

## 2. Filesystem Invariants (Fixed Standard)
* **DILARANG** menghapus atau mengganti nama folder utama: `notebooks/`, `models/`, `reports/`, `assets/`, `backend/`, `frontend/`, `docs/`, `scripts/`.
* **DILARANG** membuat folder `datasets/` atau meng-commit dataset mentah ke Git.
* **DILARANG** mengubah urutan 32 fitur pada `feature_scaler.joblib` tanpa melatih ulang dan memvalidasi ulang `models/fraud_pattern_sandbox.onnx`.

## 3. Scientific Integrity & Prohibited Actions
* Jangan pernah menggunakan Accuracy sebagai metrik utama pada *extreme class imbalance* (`0.12%` fraud) — selalu gunakan **PR-AUC (Average Precision)** dan **F1 / Recall / Precision** kelas `fraud_review`.
* Jangan mengklaim sistem ini sebagai *auto-blocking fraud detector* tanpa *human-in-the-loop*.
* Jangan melakukan *retraining* jika `models/fraud_pattern_sandbox.onnx` dan `models/feature_scaler.joblib` sudah lolos verifikasi SHA-256.

## 4. Coding, Testing & Security Standards
* **Backend (`backend/`):** Python 3.11, FastAPI, Pydantic v2, `scikit-learn==1.6.1`, `onnxruntime` CPU. Wajib lulus `python -m pytest -v`.
* **Frontend (`frontend/`):** React 18, TypeScript strict, Vite, Tailwind CSS. Wajib lulus `npm run build`.
* **Security:** Validasi ekstensi `.csv`, batas 5 MB, batas 1.000 baris per permintaan batch, dan jangan menyimpan data transaksi ke disk.

## 5. Documentation Synchronization & Git Hygiene
* Sinkronkan `README.md`, README komponen, `docs/id/`, dan `docs/en/` secara setara setiap kali ada perubahan.
* Gunakan *Conventional Commits* (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
