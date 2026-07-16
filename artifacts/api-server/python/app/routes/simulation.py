from fastapi import APIRouter

from app.schemas.simulation import SimulationRequest
from app.services.simulation_engine import simulate

router = APIRouter(prefix="/api", tags=["simulation"])


@router.post("/simulate")
def simulate_intervention(payload: SimulationRequest) -> dict:
    return simulate(payload.grid_id, payload.action_id, payload.duration_hours)
