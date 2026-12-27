import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle, Flag, RefreshCw, ShieldCheck, Sliders } from "lucide-react";
import type { AnalystDisposition, TransactionScore } from "../types/fraud";

interface Props {
  tx: TransactionScore | null;
  disposition: AnalystDisposition;
  threshold: number;
  loading: boolean;
  onSetDisposition: (txId: string, d: AnalystDisposition) => void;
  onPerturb: (txId: string, amount: number, features: Record<string, number>, threshold: number) => void;
}

export function TransactionInspector({ tx, disposition, threshold, loading, onSetDisposition, onPerturb }: Props) {
  const [editAmount, setEditAmount] = useState(0);
  const [v14, setV14] = useState(0);
  const [v17, setV17] = useState(0);

  useEffect(() => {
    if (tx) {
      setEditAmount(tx.amount);
      setV14(Number((tx.raw_features?.V14 ?? 0).toFixed(2)));
      setV17(Number((tx.raw_features?.V17 ?? 0).toFixed(2)));
    }
  }, [tx?.tx_id]);

  if (!tx) {
    return (
      <div className="flex h-full min-h-[420px] items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 text-xs text-zinc-500">
        Select a transaction from the Human Review Queue to inspect anomaly drivers.
      </div>
    );
  }

  const maxAbs = Math.max(...tx.top_deviations.map((d) => Math.abs(d.scaled_value)), 1);

  function runSandboxPerturb() {
    if (!tx) return;
    const nextFeatures: Record<string, number> = { ...tx.raw_features, V14: v14, V17: v17, Amount: editAmount };
    delete nextFeatures.LogAmount;
    onPerturb(tx.tx_id, editAmount, nextFeatures, threshold);
  }

  return (
    <div className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
      <div className="flex items-start justify-between gap-2 border-b border-zinc-800 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-bold text-white">{tx.tx_id}</span>
            <span
              className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                tx.risk_tier === "CRITICAL_REVIEW"
                  ? "bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40"
                  : tx.risk_tier === "HIGH_REVIEW"
                  ? "bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40"
                  : tx.risk_tier === "MONITOR"
                  ? "bg-sky-500/20 text-sky-300 ring-1 ring-sky-500/40"
                  : "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
              }`}
            >
              {tx.risk_tier}
            </span>
          </div>
          <div className="mt-1 text-xs text-zinc-400">{tx.recommended_action}</div>
        </div>
        <div className="text-right font-mono">
          <div className="text-lg font-bold text-white">${tx.amount.toFixed(2)}</div>
          <div className="text-[10px] text-zinc-500">{tx.latency_ms} ms CPU</div>
        </div>
      </div>

      {/* Dual-Engine Comparison */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3">
          <div className="text-[10px] uppercase tracking-wider text-zinc-500">ONNX Supervised (rf_classifier)</div>
          <div className={`mt-1 font-mono text-xl font-bold ${tx.decision === "fraud_review" ? "text-rose-400" : "text-emerald-400"}`}>
            {(tx.fraud_probability * 100).toFixed(2)}%
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className={`h-full ${tx.decision === "fraud_review" ? "bg-rose-500" : "bg-emerald-500"}`}
              style={{ width: `${Math.min(100, tx.fraud_probability * 100)}%` }}
            />
          </div>
        </div>

        <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3">
          <div className="text-[10px] uppercase tracking-wider text-zinc-500">Unsupervised (IsolationForest)</div>
          <div className="mt-1 font-mono text-xl font-bold text-amber-400">
            {(tx.isolation_anomaly_score * 100).toFixed(2)}%
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
            <div className="h-full bg-amber-400" style={{ width: `${Math.min(100, tx.isolation_anomaly_score * 100)}%` }} />
          </div>
        </div>
      </div>

      {/* Analyst Human Triage Disposition */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-zinc-400">
          <span className="font-semibold uppercase tracking-wider">Human Triage Disposition</span>
          <span className="font-mono text-amber-400">{disposition}</span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <button
            type="button"
            onClick={() => onSetDisposition(tx.tx_id, "CONFIRMED_FRAUD")}
            className={`inline-flex items-center justify-center gap-1 rounded-lg border py-1.5 font-semibold transition ${
              disposition === "CONFIRMED_FRAUD"
                ? "border-rose-500 bg-rose-500/20 text-rose-300"
                : "border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-rose-500/60"
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" /> Confirm
          </button>
          <button
            type="button"
            onClick={() => onSetDisposition(tx.tx_id, "FALSE_POSITIVE")}
            className={`inline-flex items-center justify-center gap-1 rounded-lg border py-1.5 font-semibold transition ${
              disposition === "FALSE_POSITIVE"
                ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                : "border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-emerald-500/60"
            }`}
          >
            <CheckCircle className="h-3.5 w-3.5" /> Clear FP
          </button>
          <button
            type="button"
            onClick={() => onSetDisposition(tx.tx_id, "ESCALATED")}
            className={`inline-flex items-center justify-center gap-1 rounded-lg border py-1.5 font-semibold transition ${
              disposition === "ESCALATED"
                ? "border-amber-500 bg-amber-500/20 text-amber-300"
                : "border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-amber-500/60"
            }`}
          >
            <Flag className="h-3.5 w-3.5" /> Escalate
          </button>
        </div>
      </div>

      {/* Top Feature Deviations */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
          Top-8 Robust-Scaled Feature Deviations
        </div>
        <div className="space-y-1.5 font-mono text-[11px]">
          {tx.top_deviations.map((d) => {
            const pct = Math.min(100, (Math.abs(d.scaled_value) / maxAbs) * 100);
            return (
              <div key={d.feature} className="grid grid-cols-12 items-center gap-2">
                <span className="col-span-3 text-zinc-300">{d.feature}</span>
                <div className="col-span-6 h-2 overflow-hidden rounded bg-zinc-950">
                  <div
                    className={`h-full ${d.scaled_value < 0 ? "bg-rose-500" : "bg-sky-500"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="col-span-3 text-right text-zinc-400">{d.scaled_value > 0 ? `+${d.scaled_value}` : d.scaled_value}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Perturbation Sandbox */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3 space-y-2.5">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-400">
          <Sliders className="h-3.5 w-3.5" />
          Live Pattern Perturbation Sandbox
        </div>
        <div className="grid grid-cols-3 gap-2 font-mono text-xs">
          <label className="space-y-1">
            <span className="text-[10px] text-zinc-500">Amount ($)</span>
            <input
              type="number"
              step="10"
              value={editAmount}
              onChange={(e) => setEditAmount(Number(e.target.value))}
              className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-white"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[10px] text-zinc-500">PCA V14</span>
            <input
              type="number"
              step="0.5"
              value={v14}
              onChange={(e) => setV14(Number(e.target.value))}
              className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-white"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[10px] text-zinc-500">PCA V17</span>
            <input
              type="number"
              step="0.5"
              value={v17}
              onChange={(e) => setV17(Number(e.target.value))}
              className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-white"
            />
          </label>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={runSandboxPerturb}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Re-Score Perturbed Transaction (ONNX CPU)
        </button>
      </div>
    </div>
  );
}
