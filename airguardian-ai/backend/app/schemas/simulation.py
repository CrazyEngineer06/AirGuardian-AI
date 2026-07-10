from pydantic import BaseModel, Field


class SimulationRequest(BaseModel):
    grid_id: str
    action_id: str
    duration_hours: int = Field(default=4, ge=1, le=24)


class SimulationResponse(BaseModel):
    current_aqi: int
    forecast_aqi: int
    after_action_aqi: int
    expected_reduction: int
    confidence: float
    reason: str
    affected_population_category: str


class AdvisoryRequest(BaseModel):
    grid_id: str
    language: str = "English"
