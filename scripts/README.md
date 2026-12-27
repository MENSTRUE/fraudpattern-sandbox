# Scripts — Local CLI Utilities

* **`triage_transactions.py`**: Utilitas CLI untuk menilai CSV transaksi (atau sampel bawaan) dan mengekspor antrean *human review* terurut menggunakan ONNX CPU.

### Contoh Penggunaan (PowerShell)
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
cd ..
python scripts/triage_transactions.py --threshold 0.375
python scripts/triage_transactions.py --csv transactions.csv --out review_queue.csv --json
```
