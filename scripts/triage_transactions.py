import argparse
import csv
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from app.inference.engine import FraudSandboxEngine  # noqa: E402
from app.services.fraud_service import FraudService  # noqa: E402


def main() -> None:
    parser = argparse.ArgumentParser(description="Day 75 — FraudPattern Sandbox Review Queue CLI (ONNX CPU)")
    parser.add_argument("--csv", dest="csv_in", help="Optional transaction CSV (if omitted, scores built-in test samples)")
    parser.add_argument("--out", dest="csv_out", help="Optional output CSV path for prioritized review queue")
    parser.add_argument("--threshold", type=float, default=0.375, help="Fraud review threshold (default: 0.375)")
    parser.add_argument("--json", action="store_true", help="Print full JSON summary")
    args = parser.parse_args()

    engine = FraudSandboxEngine(models_dir=ROOT / "models", default_threshold=args.threshold)
    engine.load()
    service = FraudService(engine=engine, reports_dir=ROOT / "reports")

    if args.csv_in:
        res = service.triage_csv(Path(args.csv_in).read_bytes(), threshold=args.threshold)
    else:
        res = service.get_scored_samples(threshold=args.threshold)

    if args.csv_out and res["queue"]:
        out_path = Path(args.csv_out)
        cols = ["tx_id", "amount", "fraud_probability", "isolation_anomaly_score", "risk_tier", "recommended_action", "decision"]
        with out_path.open("w", encoding="utf-8", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=cols)
            writer.writeheader()
            for item in res["queue"]:
                writer.writerow({k: item[k] for k in cols})

    if args.json:
        print(json.dumps(res, indent=2))
    else:
        print(f"Transactions Scored : {res['total_transactions']} ({res['latency_ms']} ms)")
        print(f"Flagged for Review  : {res['flagged_for_review']} (Critical: {res['critical_count']})")
        print(f"Flagged Volume      : ${res['flagged_volume_amount']:,.2f}")


if __name__ == "__main__":
    main()
