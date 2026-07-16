from fastapi import APIRouter

from app.schemas.simulation import AdvisoryRequest
from app.services.advisory_engine import generate_advisory
from app.services.report_generator import generate_report

router = APIRouter(prefix="/api", tags=["advisory"])


@router.post("/advisory")
def advisory(payload: AdvisoryRequest) -> dict:
    return generate_advisory(payload.grid_id, payload.language)


@router.get("/report/{grid_id}")
def report(grid_id: str) -> dict:
    return generate_report(grid_id)
