from fastapi import APIRouter

from app.services.forecast_service import get_forecast

router = APIRouter(prefix="/api/forecast", tags=["forecast"])


@router.get("/{grid_id}")
def forecast(grid_id: str) -> list[dict]:
    return get_forecast(grid_id)
