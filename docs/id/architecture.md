# Arsitektur Sistem & Kontrak API

* **Backend (`backend/app/`):** FastAPI modular (`routes` → `services` → `inference` → `ONNX Runtime CPU + IsolationForest`).
* **Frontend (`frontend/src/`):** React 18 + TypeScript + Tailwind CSS (Carbon/Zinc SOC Risk Ops Triage Console).
* **Kontrak Utama:** `GET /api/v1/samples`, `POST /api/v1/score` (termasuk *perturbation sandbox*), dan `POST /api/v1/triage-csv` (maks. 5 MB / 1.000 transaksi).
