# Backend — FraudPattern Sandbox (FastAPI + Dual-Engine ONNX CPU)

Backend modular berbasis **FastAPI** untuk menjalankan inferensi *dual-engine* (`models/fraud_pattern_sandbox.onnx` via `CPUExecutionProvider` + `models/isolation_forest.joblib`) dan menyusun antrean *human review* terurut.

## Struktur Modul
* `app/main.py`: Inisialisasi FastAPI, CORS, dan *lifespan* untuk memuat `FraudSandboxEngine`.
* `app/core/config.py`: Konfigurasi berbasis `pydantic-settings` (membaca `.env`).
* `app/inference/engine.py`: Konstruksi 32 fitur (`V1..V28`, `Amount`, `LogAmount`, `Time_sin`, `Time_cos`), `RobustScaler`, inferensi ONNX CPU + IsolationForest, *risk tiering*, dan ekstraksi Top-8 deviasi fitur.
* `app/services/fraud_service.py`: Parsing CSV transaksi (hingga 1.000 baris), penilaian sampel uji, dan pembacaan metrik laporan.
* `app/api/routes/health.py`: `GET /health` dan `GET /api/v1/metrics`.
* `app/api/routes/fraud.py`: `GET /api/v1/samples`, `POST /api/v1/score`, dan `POST /api/v1/triage-csv`.
* `app/schemas/fraud.py`: Kontrak skema Pydantic v2.

## API Endpoints
| Method | Path | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/health` | Status kesiapan ONNX, nama champion (`rf_classifier`), jumlah fitur (`32`), dan threshold optimal (`0.375`). |
| `GET` | `/api/v1/metrics` | Mengembalikan JSON asli dari `reports/` (`test_metrics`, `leakage_audit`, `onnx_validation`, dll.). |
| `GET` | `/api/v1/samples` | Menilai 6 transaksi uji nyata dari `models/sample_transactions.json` dengan parameter `?threshold=`. |
| `POST` | `/api/v1/score` | Menilai 1 transaksi (termasuk transaksi hasil perturbasi) + Top-8 deviasi fitur. |
| `POST` | `/api/v1/triage-csv` | Upload multipart `.csv` (maks. 5 MB, 1.000 baris) untuk menghasilkan antrean *human review* terurut. |

## Setup, Run & Testing (PowerShell)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m pytest -v
uvicorn app.main:app --reload --port 8000
```
**Status Pengujian Terverifikasi:** `5 passed in 7.88s` (Python 3.11.9, Windows).
