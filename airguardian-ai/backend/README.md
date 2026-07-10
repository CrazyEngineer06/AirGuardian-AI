# AirGuardian AI Backend

FastAPI service for the Delhi air-quality intervention copilot.

The service fetches current AQI, pollutant, and weather readings from Open-Meteo by default. If the live API is unavailable, it falls back to `app/data/delhi_demo_aqi.csv` so the demo remains runnable.

## Setup

```powershell
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

## Realtime configuration

```text
REALTIME_AQI_ENABLED=true
AQI_PROVIDER=openmeteo
REALTIME_CACHE_SECONDS=600
```

## Endpoints

- `GET /health`
- `GET /api/dashboard/summary`
- `GET /api/hotspots`
- `GET /api/hotspots/{grid_id}`
- `GET /api/forecast/{grid_id}`
- `GET /api/attribution/{grid_id}`
- `GET /api/recommendations/{grid_id}`
- `POST /api/simulate`
- `POST /api/advisory`
- `GET /api/report/{grid_id}`

## ML scripts

```powershell
python app/ml/train_model.py
python app/ml/evaluate_model.py
```
