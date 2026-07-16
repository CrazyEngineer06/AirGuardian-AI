# AirGuardian AI

Urban Air Quality Intervention Copilot for Smart Cities.

## Problem Statement

City teams often know where AQI is bad, but not why it is bad, where it will peak next, or which action should happen first. AirGuardian AI turns passive AQI monitoring into an intervention workflow for Delhi municipal officers.

## Solution Overview

AirGuardian AI combines live Open-Meteo AQI/pollutant readings with local Delhi ward context for roads, industry, construction, fires, and vulnerability signals. A FastAPI backend produces hotspots, 24-hour forecasts, source attribution, ranked enforcement recommendations, intervention simulations, health advisories, and evidence reports. A Next.js command center gives officers a map-first operational UI.

## Key Features

- Interactive Delhi AQI dashboard with hotspot map and priority table
- Ward-level source attribution across traffic, dust, waste burning, industry, and weather stagnation
- 24-hour AQI forecast with persistence baseline and confidence band
- Ranked enforcement actions with expected AQI reduction
- Intervention simulator for before/after AQI impact
- English and Hindi citizen health advisories
- Evidence report card with copy, print, and text download

## Architecture

```text
Data Sources
  Open-Meteo AQI + pollutants + weather | Local fire/context demo data | Roads/land use | Vulnerability POIs
        |
Processing
  CSV loading | Feature engineering | Ward/station mapping
        |
AI Layer
  Forecasting engine | Source attribution | Recommendation engine
  Intervention simulator | Advisory generator | Evidence report generator
        |
Backend
  FastAPI APIs on localhost:8000
        |
Frontend
  Next.js command center | React Leaflet map | Recharts | Tailwind UI
```

## Tech Stack

Frontend: Next.js, React, TypeScript, Tailwind CSS, shadcn-style components, React Leaflet, Recharts, Lucide React.

Backend: FastAPI, Python, Pandas, NumPy, Scikit-learn, Pydantic, Uvicorn.

Storage: live Open-Meteo API for AQI and weather, with local CSV/GeoJSON fallback for offline demos. The code is structured for later Supabase Postgres + PostGIS.

## Realtime AQI

By default the backend fetches current AQI and pollutant values from the Open-Meteo Air Quality API for each Delhi location. The local CSV is used only as a fallback if the network/API is unavailable.

```text
REALTIME_AQI_ENABLED=true
AQI_PROVIDER=openmeteo
REALTIME_CACHE_SECONDS=600
```

Open-Meteo values are model/forecast-based live air-quality estimates, not official CPCB station readings. For official station-style readings, add OpenAQ/CPCB ingestion later.

## Run Backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

## Run Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo Flow

1. Open the landing page and enter the command center.
2. On `/dashboard`, click Anand Vihar on the map.
3. Review AQI, source attribution, forecast, and top actions.
4. Move to `/copilot`, select an intervention, and run the simulator.
5. Generate a citizen advisory.
6. Move to `/reports`, copy or download the evidence report.

## Future Improvements

- Supabase PostGIS-backed station and ward storage
- Official CPCB/OpenAQ station ingestion
- NASA FIRMS live fire integration
- OpenStreetMap road and land-use feature extraction
- Atmospheric dispersion modelling
- Multi-city support

## Planned Data Sources

- Kaggle Delhi AQI
- CPCB/OpenAQ
- Open-Meteo
- NASA FIRMS
- OpenStreetMap
- Supabase PostGIS
