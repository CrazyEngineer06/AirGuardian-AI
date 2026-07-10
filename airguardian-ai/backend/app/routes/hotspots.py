from fastapi import APIRouter

from app.services.hotspot_service import all_hotspots, hotspot_details

router = APIRouter(prefix="/api/hotspots", tags=["hotspots"])


@router.get("")
def get_hotspots() -> list[dict]:
    return all_hotspots()


@router.get("/{grid_id}")
def get_hotspot(grid_id: str) -> dict:
    return hotspot_details(grid_id)
