# Frontend — FraudPattern Sandbox Risk Ops Console (React 18 + TypeScript + Tailwind CSS)

Antarmuka **Carbon / Zinc Security Operations (SOC) & Risk Ops Triage Console** yang terhubung langsung ke FastAPI Backend (`http://127.0.0.1:8000`).

## Fitur Utama
* **SocHeader (`src/components/SocHeader.tsx`):** Status live `ONNX · rf_classifier`, `PR-AUC 0.7689`, `ROC-AUC 0.9746`, dan `0.0167 ms` CPU.
* **Prioritized Human Review Queue (`src/pages/HomePage.tsx`):** Tabel antrean transaksi terurut berdasarkan risiko tertinggi, slider *Review Threshold* (`5%–95%`), tombol **Test Samples**, **Upload CSV**, dan **Export Queue CSV** beserta status disposisi analis.
* **TransactionInspector (`src/components/TransactionInspector.tsx`):** Perbandingan *ONNX Supervised* vs *IsolationForest*, tombol **Human Triage Disposition** (`Confirm` / `Clear FP` / `Escalate`), grafik **Top-8 Robust-Scaled Feature Deviations**, serta **Live Pattern Perturbation Sandbox** (`Amount`, `V14`, `V17`).

## Setup, Build & Run (PowerShell)
```powershell
cd frontend
npm install
npm run build
npm run dev
```
**Status Build Terverifikasi:** `tsc && vite build` lulus bersih tanpa error TypeScript.
