import json
import math
import time
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import onnxruntime as ort


def classify_tier(prob: float, threshold: float) -> tuple[str, str]:
    if prob >= max(0.75, threshold + 0.25):
        return "CRITICAL_REVIEW", "P1 · Hold & Call Cardholder"
    if prob >= threshold:
        return "HIGH_REVIEW", "P2 · Queue for Analyst Triage"
    if prob >= max(0.10, threshold * 0.45):
        return "MONITOR", "P3 · Passive Velocity Watch"
    return "CLEAR", "Auto-Clear · Normal Pattern"


class FraudSandboxEngine:
    def __init__(self, models_dir: Path, default_threshold: float = 0.375) -> None:
        self.models_dir = models_dir
        self.default_threshold = default_threshold
        self.ready = False
        self.champion_model = "rf_classifier"
        self.input_name = "tx_features"
        self.feature_cols: list[str] = []
        self.scaler = None
        self.iso_forest = None
        self.sample_transactions: list[dict[str, Any]] = []
        self.session: ort.InferenceSession | None = None

    def load(self) -> None:
        scaler_path = self.models_dir / "feature_scaler.joblib"
        onnx_path = self.models_dir / "fraud_pattern_sandbox.onnx"
        iso_path = self.models_dir / "isolation_forest.joblib"
        meta_path = self.models_dir / "model_metadata.json"
        samples_path = self.models_dir / "sample_transactions.json"

        bundle = joblib.load(scaler_path)
        self.scaler = bundle["scaler"]
        self.feature_cols = list(bundle["feature_cols"])
        if "optimal_threshold" in bundle:
            self.default_threshold = float(bundle["optimal_threshold"])

        if iso_path.exists():
            self.iso_forest = joblib.load(iso_path)

        if meta_path.exists():
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
            self.champion_model = str(meta.get("champion_model", "rf_classifier"))

        if samples_path.exists():
            self.sample_transactions = json.loads(samples_path.read_text(encoding="utf-8"))

        self.session = ort.InferenceSession(str(onnx_path), providers=["CPUExecutionProvider"])
        self.input_name = self.session.get_inputs()[0].name
        self.ready = True

    def _build_feature_row(self, rec: dict[str, Any]) -> tuple[np.ndarray, dict[str, float]]:
        amount = max(0.0, float(rec.get("Amount", 0.0)))
        raw_time = float(rec.get("Time", 43200.0))
        time_mod = raw_time % 86400.0

        merged = dict(rec)
        merged["Amount"] = amount
        if "LogAmount" not in merged or merged["LogAmount"] is None:
            merged["LogAmount"] = math.log1p(amount)
        if "Time_sin" not in merged or merged["Time_sin"] is None:
            merged["Time_sin"] = math.sin(2.0 * math.pi * time_mod / 86400.0)
        if "Time_cos" not in merged or merged["Time_cos"] is None:
            merged["Time_cos"] = math.cos(2.0 * math.pi * time_mod / 86400.0)

        vec = []
        clean_map: dict[str, float] = {}
        for col in self.feature_cols:
            val = float(merged.get(col, 0.0) or 0.0)
            vec.append(val)
            clean_map[col] = round(val, 6)
        return np.asarray(vec, dtype=np.float32), clean_map

    def score_batch(
        self,
        records: list[dict[str, Any]],
        tx_ids: list[str],
        threshold: float | None = None,
        true_labels: list[int | None] | None = None,
    ) -> list[dict[str, Any]]:
        assert self.ready and self.session is not None and self.scaler is not None
        t0 = time.perf_counter()
        thr = self.default_threshold if threshold is None else float(threshold)

        raw_vecs = []
        clean_maps = []
        for r in records:
            v, cm = self._build_feature_row(r)
            raw_vecs.append(v)
            clean_maps.append(cm)

        X_raw = np.vstack(raw_vecs).astype(np.float32)
        X_scaled = self.scaler.transform(X_raw).astype(np.float32)

        outs = self.session.run(None, {self.input_name: X_scaled})
        if len(outs) >= 2:
            probs = np.asarray(outs[1], dtype=np.float32)[:, 1]
        else:
            logits = np.asarray(outs[0], dtype=np.float32)
            e = np.exp(logits - logits.max(axis=1, keepdims=True))
            probs = (e / e.sum(axis=1, keepdims=True))[:, 1]

        if self.iso_forest is not None:
            iso_raw = -self.iso_forest.decision_function(X_scaled)
            iso_scores = 1.0 / (1.0 + np.exp(-iso_raw * 5.0))
        else:
            iso_scores = np.zeros(len(records), dtype=np.float32)

        batch_ms = round((time.perf_counter() - t0) * 1000.0, 3)
        per_item_ms = round(batch_ms / max(len(records), 1), 3)

        results: list[dict[str, Any]] = []
        for idx in range(len(records)):
            prob = float(probs[idx])
            iso_s = float(iso_scores[idx])
            tier, action = classify_tier(prob, thr)
            decision = "fraud_review" if prob >= thr else "normal"

            # Top-8 largest absolute scaled deviations for analyst inspection
            abs_idx = np.argsort(np.abs(X_scaled[idx]))[::-1][:8]
            deviations = [
                {
                    "feature": self.feature_cols[int(j)],
                    "raw_value": round(float(X_raw[idx, int(j)]), 4),
                    "scaled_value": round(float(X_scaled[idx, int(j)]), 3),
                }
                for j in abs_idx
            ]

            results.append({
                "tx_id": tx_ids[idx],
                "amount": round(float(clean_maps[idx].get("Amount", 0.0)), 2),
                "fraud_probability": round(prob, 6),
                "isolation_anomaly_score": round(iso_s, 6),
                "decision": decision,
                "risk_tier": tier,
                "recommended_action": action,
                "threshold": round(thr, 4),
                "top_deviations": deviations,
                "true_label": true_labels[idx] if true_labels else None,
                "raw_features": clean_maps[idx],
                "latency_ms": per_item_ms,
            })
        return results
