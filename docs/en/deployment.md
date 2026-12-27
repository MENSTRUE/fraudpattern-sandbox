# Deployment Guide & Readiness Checklist

* **Configuration:** Copy `.env.example` to `.env` to set `HOST`, `PORT`, `CORS_ORIGINS`, `FRAUD_THRESHOLD=0.375`, and `VITE_API_BASE_URL`.
* **Production Readiness (Planned):** Add HTTPS reverse proxy, analyst RBAC authentication, disposition audit database, and streaming ingestion.
