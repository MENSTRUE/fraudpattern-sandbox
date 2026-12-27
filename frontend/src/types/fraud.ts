export interface FeatureDeviation {
  feature: string;
  raw_value: number;
  scaled_value: number;
}

export interface TransactionScore {
  tx_id: string;
  amount: number;
  fraud_probability: number;
  isolation_anomaly_score: number;
  decision: "fraud_review" | "normal";
  risk_tier: "CRITICAL_REVIEW" | "HIGH_REVIEW" | "MONITOR" | "CLEAR";
  recommended_action: string;
  threshold: number;
  top_deviations: FeatureDeviation[];
  true_label?: number | null;
  raw_features: Record<string, number>;
  latency_ms: number;
}

export interface TriageQueueResponse {
  total_transactions: number;
  flagged_for_review: number;
  critical_count: number;
  flagged_volume_amount: number;
  avg_fraud_probability: number;
  threshold: number;
  queue: TransactionScore[];
  latency_ms: number;
}

export interface HealthResponse {
  status: string;
  onnx_ready: boolean;
  champion_model: string;
  input_name: string;
  n_features: number;
  optimal_threshold: number;
}

export interface MetricsPayload {
  test_metrics?: {
    n_test_transactions?: number;
    test_metrics?: { pr_auc?: number; roc_auc?: number; f1?: number; precision?: number; recall?: number };
  };
  leakage_audit?: {
    cross_split_md5_overlap?: number;
  };
  onnx_validation?: {
    max_abs_diff?: number;
    median_ms_cpu?: number;
  };
}

export type AnalystDisposition = "PENDING" | "CONFIRMED_FRAUD" | "FALSE_POSITIVE" | "ESCALATED";
