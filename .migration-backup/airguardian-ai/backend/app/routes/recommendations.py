from fastapi import APIRouter

from app.services.recommendation_engine import get_recommendations

router = APIRouter(prefix="/api/recommendations", tags=["recommendations"])


@router.get("/{grid_id}")
def recommendations(grid_id: str) -> list[dict]:
    return get_recommendations(grid_id)
