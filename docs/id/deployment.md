# Panduan Deployment & Readiness Checklist

* **Konfigurasi (`.env.example`):** `HOST`, `PORT`, `CORS_ORIGINS`, `MODELS_DIR`, `REPORTS_DIR`, `FRAUD_THRESHOLD=0.375`, `VITE_API_BASE_URL`.
* **Deployment Lokal:** `uvicorn app.main:app --host 0.0.0.0 --port 8000` (backend) dan `npm run build` → `frontend/dist/` (frontend).
* **Readiness Checklist Produksi (Belum Diimplementasikan):** Tambahkan HTTPS reverse proxy, autentikasi RBAC analis, *audit log* disposisi ke database, dan integrasi *streaming*.
