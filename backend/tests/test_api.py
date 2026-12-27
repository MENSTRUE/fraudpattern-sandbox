from fastapi.testclient import TestClient
from app.main import app


def test_health_endpoint():
    with TestClient(app) as client:
        res = client.get("/health")
        assert res.status_code == 200
        data = res.json()
        assert data["onnx_ready"] is True
        assert data["n_features"] == 32


def test_metrics_and_samples_queue():
    with TestClient(app) as client:
        m = client.get("/api/v1/metrics")
        assert m.status_code == 200
        assert "test_metrics" in m.json()

        s = client.get("/api/v1/samples")
        assert s.status_code == 200
        data = s.json()
        assert data["total_transactions"] == 6
        assert data["queue"][0]["fraud_probability"] >= data["queue"][-1]["fraud_probability"]


def test_score_single_transaction():
    with TestClient(app) as client:
        samples = client.get("/api/v1/samples").json()["queue"]
        top_tx = samples[0]
        res = client.post(
            "/api/v1/score",
            json={
                "transaction": {
                    "tx_id": "CUSTOM-001",
                    "Amount": top_tx["amount"],
                    "features": top_tx["raw_features"],
                },
                "threshold": 0.375,
            },
        )
        assert res.status_code == 200
        data = res.json()
        assert data["tx_id"] == "CUSTOM-001"
        assert len(data["top_deviations"]) == 8


def test_threshold_control_updates_flagged_count():
    with TestClient(app) as client:
        low = client.get("/api/v1/samples?threshold=0.05").json()
        high = client.get("/api/v1/samples?threshold=0.95").json()
        assert low["flagged_for_review"] >= high["flagged_for_review"]


def test_triage_csv_batch():
    cols = ["tx_id", "Time", "Amount"] + [f"V{i}" for i in range(1, 29)]
    row1 = ["TX-NORM", "40000", "25.50"] + ["0.0"] * 28
    row2 = ["TX-ANOM", "41000", "450.00"] + ["-6.0" if i in (10, 12, 14, 17) else "0.1" for i in range(1, 29)]
    csv_body = ",".join(cols) + "\n" + ",".join(row1) + "\n" + ",".join(row2) + "\n"
    with TestClient(app) as client:
        res = client.post(
            "/api/v1/triage-csv",
            files={"file": ("tx_batch.csv", csv_body.encode("utf-8"), "text/csv")},
            data={"threshold": "0.375"},
        )
        assert res.status_code == 200
        data = res.json()
        assert data["total_transactions"] == 2
        assert data["queue"][0]["tx_id"] == "TX-ANOM"
