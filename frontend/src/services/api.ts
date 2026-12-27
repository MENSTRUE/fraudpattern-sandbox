import type { HealthResponse, MetricsPayload, TransactionScore, TriageQueueResponse } from "../types/fraud";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export async function fetchHealth(): Promise<HealthResponse> {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error(`Health check failed (${res.status})`);
  return res.json();
}

export async function fetchMetrics(): Promise<MetricsPayload> {
  const res = await fetch(`${API_BASE}/api/v1/metrics`);
  if (!res.ok) throw new Error(`Metrics fetch failed (${res.status})`);
  return res.json();
}

export async function fetchSampleQueue(threshold: number): Promise<TriageQueueResponse> {
  const res = await fetch(`${API_BASE}/api/v1/samples?threshold=${threshold}`);
  if (!res.ok) throw new Error(`Samples fetch failed (${res.status})`);
  return res.json();
}

export async function scoreTransactionApi(
  txId: string,
  amount: number,
  features: Record<string, number>,
  threshold: number
): Promise<TransactionScore> {
  const res = await fetch(`${API_BASE}/api/v1/score`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      transaction: { tx_id: txId, Amount: amount, features },
      threshold,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Scoring failed" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export async function triageCsvApi(file: File, threshold: number): Promise<TriageQueueResponse> {
  const form = new FormData();
  form.append("file", file);
  form.append("threshold", String(threshold));
  const res = await fetch(`${API_BASE}/api/v1/triage-csv`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "CSV triage failed" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}
