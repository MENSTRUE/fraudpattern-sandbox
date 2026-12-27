from typing import Literal, Optional
from pydantic import BaseModel, Field


class TransactionInput(BaseModel):
    tx_id: Optional[str] = Field(default=None, max_length=64)
    Time: Optional[float] = Field(default=43200.0, ge=0.0)
    Amount: float = Field(default=149.99, ge=0.0)
    features: dict[str, float] = Field(default_factory=dict, description="V1..V28 and optional engineered features")


class FeatureDeviation(BaseModel):
    feature: str
    raw_value: float
    scaled_value: float


class ScoreRequest(BaseModel):
    transaction: TransactionInput
    threshold: Optional[float] = Field(default=None, ge=0.05, le=0.95)


class TransactionScore(BaseModel):
    tx_id: str
    amount: float
    fraud_probability: float
    isolation_anomaly_score: float
    decision: Literal["fraud_review", "normal"]
    risk_tier: Literal["CRITICAL_REVIEW", "HIGH_REVIEW", "MONITOR", "CLEAR"]
    recommended_action: str
    threshold: float
    top_deviations: list[FeatureDeviation]
    true_label: Optional[int] = None
    raw_features: dict[str, float] = Field(default_factory=dict)
    latency_ms: float


class TriageQueueResponse(BaseModel):
    total_transactions: int
    flagged_for_review: int
    critical_count: int
    flagged_volume_amount: float
    avg_fraud_probability: float
    threshold: float
    queue: list[TransactionScore]
    latency_ms: float


class HealthResponse(BaseModel):
    status: str
    onnx_ready: bool
    champion_model: str
    input_name: str
    n_features: int
    optimal_threshold: float
