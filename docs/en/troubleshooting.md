# Troubleshooting

* **Joblib version mismatch:** Ensure `scikit-learn==1.6.1` is installed in `backend/.venv`.
* **Header shows `OFFLINE`:** Verify FastAPI is running on `http://127.0.0.1:8000/health` and CORS allows `http://localhost:5173`.
* **HTTP 422 on CSV upload:** Ensure the CSV includes valid numeric columns (`Amount`, `V1..V28`) and at least 1 transaction row.
