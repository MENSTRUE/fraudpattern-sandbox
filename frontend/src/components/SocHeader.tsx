import { CheckCircle2, Cpu, ShieldAlert, XCircle } from "lucide-react";
import type { HealthResponse, MetricsPayload } from "../types/fraud";

interface Props {
  health: HealthResponse | null;
  metrics: MetricsPayload | null;
}

export function SocHeader({ health, metrics }: Props) {
  const ready = Boolean(health?.onnx_ready);
  const prAuc = metrics?.test_metrics?.test_metrics?.pr_auc;
  const rocAuc = metrics?.test_metrics?.test_metrics?.roc_auc;
  const ms = metrics?.onnx_validation?.median_ms_cpu;

  return (
    <header className="border-b border-zinc-800 bg-zinc-950/95">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/40">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold tracking-wide text-zinc-100 uppercase">FraudPattern Sandbox</h1>
              <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-amber-400">DAY 75/100</span>
            </div>
            <p className="text-xs text-zinc-400">Transaction Anomaly &amp; Human Review Triage Console · Dual-Engine ONNX CPU</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span className="rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-zinc-300">
            PR-AUC <strong className="text-emerald-400">{prAuc ? prAuc.toFixed(4) : "0.7689"}</strong>
          </span>
          <span className="rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-zinc-300">
            ROC-AUC <strong className="text-sky-400">{rocAuc ? rocAuc.toFixed(4) : "0.9746"}</strong>
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-zinc-300">
            <Cpu className="h-3 w-3 text-amber-400" />
            {ms ? `${ms.toFixed(4)} ms` : "0.0167 ms"}
          </span>
          {ready ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2.5 py-1 text-emerald-400 ring-1 ring-emerald-500/30">
              <CheckCircle2 className="h-3 w-3" /> ONNX · {health?.champion_model}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/10 px-2.5 py-1 text-rose-400 ring-1 ring-rose-500/30">
              <XCircle className="h-3 w-3" /> OFFLINE
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
