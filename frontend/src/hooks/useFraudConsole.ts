import { useEffect, useState } from "react";
import { fetchHealth, fetchMetrics, fetchSampleQueue, scoreTransactionApi, triageCsvApi } from "../services/api";
import type { AnalystDisposition, HealthResponse, MetricsPayload, TransactionScore, TriageQueueResponse } from "../types/fraud";

export function useFraudConsole() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [metrics, setMetrics] = useState<MetricsPayload | null>(null);
  const [queueData, setQueueData] = useState<TriageQueueResponse | null>(null);
  const [selectedTx, setSelectedTx] = useState<TransactionScore | null>(null);
  const [dispositions, setDispositions] = useState<Record<string, AnalystDisposition>>({});
  const [threshold, setThreshold] = useState(0.375);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchHealth(), fetchMetrics()])
      .then(([h, m]) => {
        setHealth(h);
        setMetrics(m);
        const thr = h.optimal_threshold ?? 0.375;
        setThreshold(thr);
        return fetchSampleQueue(thr);
      })
      .then((q) => {
        setQueueData(q);
        if (q.queue.length > 0) setSelectedTx(q.queue[0]);
      })
      .catch(() => setHealth(null));
  }, []);

  async function reloadSamples(thr: number) {
    setLoading(true);
    setError(null);
    try {
      const q = await fetchSampleQueue(thr);
      setQueueData(q);
      if (q.queue.length > 0) setSelectedTx(q.queue[0]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load sample queue");
    } finally {
      setLoading(false);
    }
  }

  async function uploadCsv(file: File, thr: number) {
    setLoading(true);
    setError(null);
    try {
      const q = await triageCsvApi(file, thr);
      setQueueData(q);
      if (q.queue.length > 0) setSelectedTx(q.queue[0]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to triage CSV");
    } finally {
      setLoading(false);
    }
  }

  async function perturbSelected(txId: string, amount: number, features: Record<string, number>, thr: number) {
    setLoading(true);
    setError(null);
    try {
      const updated = await scoreTransactionApi(txId, amount, features, thr);
      setSelectedTx(updated);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to re-score transaction");
    } finally {
      setLoading(false);
    }
  }

  function setDisposition(txId: string, status: AnalystDisposition) {
    setDispositions((prev) => ({ ...prev, [txId]: status }));
  }

  return {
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
  };
}
