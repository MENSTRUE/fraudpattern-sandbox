import csv
import io
import json
import time
from pathlib import Path
from typing import Any

from app.inference.engine import FraudSandboxEngine


class FraudService:
    def __init__(self, engine: FraudSandboxEngine, reports_dir: Path) -> None:
        self.engine = engine
        self.reports_dir = reports_dir

    def get_health(self) -> dict[str, Any]:
        return {
            "status": "ok" if self.engine.ready else "loading",
            "onnx_ready": self.engine.ready,
            "champion_model": self.engine.champion_model,
            "input_name": self.engine.input_name,
            "n_features": len(self.engine.feature_cols),
            "optimal_threshold": self.engine.default_threshold,
        }

    def get_metrics(self) -> dict[str, Any]:
        def _read(name: str) -> dict[str, Any]:
            p = self.reports_dir / name
            return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}

        return {
            "test_metrics": _read("test_metrics.json"),
            "validation_selection": _read("validation_selection.json"),
            "leakage_audit": _read("leakage_audit.json"),
            "onnx_validation": _read("onnx_validation.json"),
            "dataset_audit": _read("dataset_audit.json"),
        }

    def get_scored_samples(self, threshold: float | None = None) -> dict[str, Any]:
        t0 = time.perf_counter()
        samples = self.engine.sample_transactions
        if not samples:
            raise ValueError("No sample transactions available.")

        tx_ids = [f"TEST-TX-{i+1:03d}" for i in range(len(samples))]
        labels = [int(s["Class"]) if "Class" in s else None for s in samples]
        scored = self.engine.score_batch(samples, tx_ids=tx_ids, threshold=threshold, true_labels=labels)
        return self._summarize_queue(scored, threshold, t0)

    def score_single(self, tx_dict: dict[str, Any], threshold: float | None = None) -> dict[str, Any]:
        tx_id = str(tx_dict.get("tx_id") or "SANDBOX-TX-001")
        merged = dict(tx_dict.get("features") or {})
        merged["Amount"] = float(tx_dict.get("Amount", 0.0))
        merged["Time"] = float(tx_dict.get("Time", 43200.0))
        return self.engine.score_batch([merged], tx_ids=[tx_id], threshold=threshold)[0]

    def triage_csv(self, csv_bytes: bytes, threshold: float | None = None, max_rows: int = 1000) -> dict[str, Any]:
        t0 = time.perf_counter()
        text = csv_bytes.decode("utf-8-sig", errors="replace")
        reader = csv.DictReader(io.StringIO(text))
        if not reader.fieldnames:
            raise ValueError("CSV must contain a header row.")

        records: list[dict[str, Any]] = []
        tx_ids: list[str] = []
        labels: list[int | None] = []

        for idx, row in enumerate(reader, start=1):
            tx_id = str(row.get("tx_id") or row.get("transaction_id") or f"CSV-TX-{idx:04d}").strip()
            rec: dict[str, Any] = {}
            for k, v in row.items():
                if k in ("tx_id", "transaction_id"):
                    continue
                if k == "Class" and v not in (None, ""):
                    try:
                        rec["Class"] = int(float(v))
                    except ValueError:
                        pass
                elif v not in (None, ""):
                    try:
                        rec[k] = float(v)
                    except ValueError:
                        pass
            records.append(rec)
            tx_ids.append(tx_id)
            labels.append(rec.get("Class"))
            if len(records) >= max_rows:
                break

        if not records:
            raise ValueError("CSV contains no valid transaction rows.")

        scored = self.engine.score_batch(records, tx_ids=tx_ids, threshold=threshold, true_labels=labels)
        return self._summarize_queue(scored, threshold, t0)

    def _summarize_queue(self, scored: list[dict[str, Any]], threshold: float | None, t0: float) -> dict[str, Any]:
        thr = self.engine.default_threshold if threshold is None else float(threshold)
        scored.sort(key=lambda x: (x["fraud_probability"], x["isolation_anomaly_score"]), reverse=True)
        flagged = [x for x in scored if x["decision"] == "fraud_review"]
        critical = [x for x in scored if x["risk_tier"] == "CRITICAL_REVIEW"]
        flagged_vol = sum(x["amount"] for x in flagged)
        avg_prob = sum(x["fraud_probability"] for x in scored) / max(len(scored), 1)
        return {
            "total_transactions": len(scored),
            "flagged_for_review": len(flagged),
            "critical_count": len(critical),
            "flagged_volume_amount": round(flagged_vol, 2),
            "avg_fraud_probability": round(avg_prob, 6),
            "threshold": round(thr, 4),
            "queue": scored[:150],
            "latency_ms": round((time.perf_counter() - t0) * 1000.0, 3),
        }
