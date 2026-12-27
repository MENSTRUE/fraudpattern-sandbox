from fastapi import APIRouter, File, Form, HTTPException, Query, Request, UploadFile
from app.schemas.fraud import ScoreRequest, TransactionScore, TriageQueueResponse

router = APIRouter(prefix="/api/v1", tags=["fraud"])


@router.get("/samples", response_model=TriageQueueResponse)
def get_scored_samples(
    request: Request,
    threshold: float | None = Query(default=None, ge=0.05, le=0.95),
):
    try:
        return request.app.state.service.get_scored_samples(threshold=threshold)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.post("/score", response_model=TransactionScore)
def score_single_transaction(payload: ScoreRequest, request: Request):
    try:
        return request.app.state.service.score_single(
            tx_dict=payload.transaction.model_dump(),
            threshold=payload.threshold,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.post("/triage-csv", response_model=TriageQueueResponse)
async def triage_csv_transactions(
    request: Request,
    file: UploadFile = File(...),
    threshold: float | None = Form(default=None),
):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only .csv files are supported.")
    raw = await file.read()
    if len(raw) > 5 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="CSV file exceeds 5 MB limit.")
    try:
        return request.app.state.service.triage_csv(raw, threshold=threshold)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
