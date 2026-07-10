from pydantic import BaseModel


class Recommendation(BaseModel):
    action_id: str
    action_title: str
    description: str
    priority_score: int
    expected_reduction: int
    feasibility: str
    confidence: float
    evidence: list[str]
    best_time_window: str
