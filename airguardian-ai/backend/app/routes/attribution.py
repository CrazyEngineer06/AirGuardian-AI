from fastapi import APIRouter

from app.services.attribution_engine import attribute

router = APIRouter(prefix="/api/attribution", tags=["attribution"])


@router.get("/{grid_id}")
def attribution(grid_id: str) -> dict:
    return attribute(grid_id)
