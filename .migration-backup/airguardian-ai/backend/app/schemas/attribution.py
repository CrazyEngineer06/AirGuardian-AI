from pydantic import BaseModel


class AttributionResponse(BaseModel):
    primary_source: str
    confidence: float
    source_scores: dict[str, float]
    evidence: list[str]
    pollutant_signals: dict[str, float | int | bool]
