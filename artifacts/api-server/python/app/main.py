from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routes import advisory, attribution, dashboard, forecast, hotspots, recommendations, simulation

app = FastAPI(title=settings.app_name, version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(dashboard.router)
app.include_router(hotspots.router)
app.include_router(forecast.router)
app.include_router(attribution.router)
app.include_router(recommendations.router)
app.include_router(simulation.router)
app.include_router(advisory.router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": settings.app_name}


@app.get("/api/healthz")
def healthz() -> dict[str, str]:
    return {"status": "ok"}
