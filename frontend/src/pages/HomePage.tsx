import { AlertCircle, Download, RotateCcw, Upload } from "lucide-react";
import { SocHeader } from "../components/SocHeader";
import { TransactionInspector } from "../components/TransactionInspector";
import { useFraudConsole } from "../hooks/useFraudConsole";

export function HomePage() {
  const {
    health,
    metrics,
    queueData,
    selectedTx,
    setSelectedTx,
    dispositions,
    setDisposition,
    threshold,
    setThreshold,
    loading,
    error,
    reloadSamples,
    uploadCsv,
    perturbSelected,
  } = useFraudConsole();

  function exportQueueCsv() {
    if (!queueData) return;
    const header = "tx_id,amount,fraud_probability,isolation_anomaly_score,risk_tier,recommended_action,disposition";
    const rows = queueData.queue.map(
      (r) =>
        `"${r.tx_id}",${r.amount},${r.fraud_probability},${r.isolation_anomaly_score},${r.risk_tier},"${r.recommended_action}",${dispositions[r.tx_id] ?? "PENDING"}`
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fraud_review_queue_day75.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <SocHeader health={health} metrics={metrics} />

      <main className="mx-auto max-w-7xl space-y-4 px-4 py-5">
        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            {error}
          </div>
        )}

        {/* Control & KPI Ribbon */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/70 px-4 py-3">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div>
              <span className="text-zinc-500">Queue: </span>
              <strong className="font-mono text-white">{queueData?.total_transactions ?? 0} tx</strong>
            </div>
            <div>
              <span className="text-zinc-500">Flagged: </span>
              <strong className="font-mono text-rose-400">{queueData?.flagged_for_review ?? 0}</strong>
            </div>
            <div>
              <span className="text-zinc-500">Flagged Volume: </span>
              <strong className="font-mono text-amber-400">
                ${(queueData?.flagged_volume_amount ?? 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}
              </strong>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5">
              <span className="text-zinc-400">Review Threshold:</span>
              <input
                type="range"
                min={0.05}
                max={0.95}
                step={0.025}
                value={threshold}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setThreshold(next);
                  reloadSamples(next);
                }}
                className="w-24 accent-amber-400"
              />
              <span className="w-11 font-mono font-bold text-amber-400">{(threshold * 100).toFixed(1)}%</span>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => reloadSamples(threshold)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 font-semibold text-zinc-200 hover:border-amber-500"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Test Samples
            </button>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 font-bold text-zinc-950 hover:bg-amber-400">
              <Upload className="h-3.5 w-3.5" /> Upload CSV
              <input
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadCsv(f, threshold);
                }}
              />
            </label>

            <button
              type="button"
              disabled={!queueData}
              onClick={exportQueueCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 font-semibold text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" /> Export Queue
            </button>
          </div>
        </section>

        {/* Split-Pane SOC Workspace */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left: Prioritized Human Review Queue */}
          <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/70 lg:col-span-7">
            <div className="border-b border-zinc-800 px-4 py-2.5 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                Prioritized Human Review Queue (Ranked by ONNX Risk)
              </span>
              <span className="font-mono text-[11px] text-zinc-500">{queueData?.latency_ms ?? 0} ms</span>
            </div>
            <div className="max-h-[540px] overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 border-b border-zinc-800 bg-zinc-950 text-[11px] text-zinc-400">
                  <tr>
                    <th className="px-3.5 py-2.5">TX ID</th>
                    <th className="px-3.5 py-2.5 text-right">Amount</th>
                    <th className="px-3.5 py-2.5 text-right">ONNX Risk</th>
                    <th className="px-3.5 py-2.5 text-right">IsoForest</th>
                    <th className="px-3.5 py-2.5">Tier</th>
                    <th className="px-3.5 py-2.5">Triage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70 font-mono">
                  {queueData?.queue.map((item) => {
                    const active = selectedTx?.tx_id === item.tx_id;
                    const disp = dispositions[item.tx_id] ?? "PENDING";
                    return (
                      <tr
                        key={item.tx_id}
                        onClick={() => setSelectedTx(item)}
                        className={`cursor-pointer transition ${active ? "bg-amber-500/10" : "hover:bg-zinc-800/50"}`}
                      >
                        <td className="px-3.5 py-2.5 font-semibold text-white">{item.tx_id}</td>
                        <td className="px-3.5 py-2.5 text-right text-zinc-300">${item.amount.toFixed(2)}</td>
                        <td className={`px-3.5 py-2.5 text-right font-bold ${item.decision === "fraud_review" ? "text-rose-400" : "text-emerald-400"}`}>
                          {(item.fraud_probability * 100).toFixed(1)}%
                        </td>
                        <td className="px-3.5 py-2.5 text-right text-amber-300">
                          {(item.isolation_anomaly_score * 100).toFixed(1)}%
                        </td>
                        <td className="px-3.5 py-2.5">
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                              item.risk_tier === "CRITICAL_REVIEW"
                                ? "bg-rose-500/20 text-rose-300"
                                : item.risk_tier === "HIGH_REVIEW"
                                ? "bg-amber-500/20 text-amber-300"
                                : item.risk_tier === "MONITOR"
                                ? "bg-sky-500/20 text-sky-300"
                                : "bg-emerald-500/20 text-emerald-300"
                            }`}
                          >
                            {item.risk_tier.replace("_REVIEW", "")}
                          </span>
                        </td>
                        <td className="px-3.5 py-2.5 text-[10px] text-zinc-400">{disp}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: Transaction Inspector & Perturbation Sandbox */}
          <div className="lg:col-span-5">
            <TransactionInspector
              tx={selectedTx}
              disposition={selectedTx ? dispositions[selectedTx.tx_id] ?? "PENDING" : "PENDING"}
              threshold={threshold}
              loading={loading}
              onSetDisposition={setDisposition}
              onPerturb={perturbSelected}
            />
          </div>
        </section>
      </main>
    </div>
  );
}
