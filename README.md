# AirGuardian AI 🛡️

**Urban Air Quality Intervention Copilot for Smart Cities**

AirGuardian AI is a real-time air quality command centre for Delhi, built for city officers and environmental managers aged 35–55 who need to act fast. It doesn't just show AQI numbers — it explains *why* pollution is rising, *where* it will peak next, *which source* is most responsible, and *which enforcement action* should happen first.

---

## Live Demo

> Deployed on Replit — frontend at `/`, API at `/api`

---

## What It Does

| Feature | Description |
|---|---|
| **Real-time AQI map** | 12 Delhi ward locations, refreshed live from the Open-Meteo Air Quality API (see [Data Sources](#data-sources) for the resolution caveat) |
| **Source attribution** | AI scoring engine identifies whether pollution comes from traffic, construction dust, waste burning, industrial emissions, or weather stagnation |
| **24-hour forecast** | Predictive AQI curve per ward using weather and historical patterns |
| **Intervention copilot** | Ranked enforcement recommendations with priority scores |
| **Citizen advisories** | Public-facing health alerts per ward and risk level |
| **Evidence reports** | Server-rendered PDF download, plus copy / plain-text / print, for regulatory submissions |

---

## How the Attribution Engine Works

The engine does **not** use a black-box ML model. It runs a transparent weighted scoring formula over real-time sensor data:

```
Traffic score     = road_density × 34 + (NO₂/100) × 32 + rush_hour_bonus + low_wind_bonus
Construction score = PM10/PM2.5 ratio × 38 + construction_zone_score × 36 + dry_weather_bonus
Burning score     = fire_count × 22 + (PM2.5/210) × 22 + night_hour_bonus
Industrial score  = industrial_zone_score × 42 + (SO₂/40) × 26 + (NO₂/100) × 11
Stagnation score  = low_wind_penalty + humidity_factor + (AQI/350) × 28
```

Each score is normalised to a percentage. The highest becomes `primary_source`. Confidence is scaled 58–93% based on how dominant the top source is.

### Data Sources

| Field | Source | Live? | Refresh |
|---|---|---|---|
| PM2.5, PM10, NO₂, SO₂, CO, O₃, AQI | [Open-Meteo Air Quality API](https://open-meteo.com) | Yes | Upstream publishes hourly; app caches 10 min |
| Wind speed, humidity, temperature | [Open-Meteo Weather API](https://open-meteo.com) | Yes | Upstream hourly; app caches 10 min |
| Road congestion (`road_density`) | [TomTom Traffic Flow API](https://developer.tomtom.com) | Only with `TOMTOM_API_KEY` set | 15 min |
| Construction sites (`construction_score`) | [OpenStreetMap Overpass API](https://overpass-api.de) | Best-effort | 24 hours |
| Industrial zones (`industrial_score`) | [OpenStreetMap Overpass API](https://overpass-api.de) | Best-effort | 24 hours |
| `fire_count` | `delhi_fire_hotspots.csv` | **No — static** | Never |
| `school_count`, `hospital_count`, `population_risk_score` | `delhi_demo_aqi.csv` | **No — static** | Never |
| Ward names and coordinates | `delhi_demo_aqi.csv` | **No — static** | Never |

All external sources fall back to static CSV values on failure — the app never goes down due to an API outage. Every response carries a `provenance` block naming the actual source of each field, and the dashboard renders it, so a fallback is never mistaken for a live reading.

#### Resolution caveat — read this before trusting ward-level differences

Open-Meteo air quality is a **modelled ~11 km (0.1°) CAMS grid, not ground-sensor data from CPCB stations**. Delhi's 12 ward locations resolve to roughly 8 distinct grid cells, so several wards receive identical pollutant readings — ITO, RK Puram, Connaught Place, and Lajpat Nagar share one cell; Punjabi Bagh and Rohini share another.

Ward-to-ward variation visible in the UI therefore comes largely from the **static** per-ward columns (`road_density`, `industrial_score`, `construction_score`, `fire_count`, `population_risk_score`), not from measured differences in air quality. Treat the map as "live city-scale AQI, ward-scale context" rather than per-ward measurement. Wiring in the CPCB/CAAQMS station feed is the correct fix and is tracked under [Limitations & Roadmap](#limitations--roadmap).

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Replit Proxy                      │
│              (path-based routing)                    │
└──────────┬──────────────────────┬───────────────────┘
           │ /                    │ /api
           ▼                      ▼
┌──────────────────┐   ┌──────────────────────────────┐
│  React + Vite    │   │  Python FastAPI + Uvicorn     │
│  (airguardian)   │   │  (api-server)                 │
│                  │   │                               │
│  wouter routing  │   │  /api/hotspots                │
│  Tailwind v4     │   │  /api/dashboard/summary       │
│  Recharts        │   │  /api/forecast/{id}           │
│  Leaflet map     │   │  /api/attribution/{id}        │
└──────────────────┘   │  /api/recommendations/{id}    │
                       │  /api/simulation              │
                       │  /api/advisory                │
                       │  /api/report/{id}             │
                       │  /api/report/{id}/pdf         │
                       │  /api/healthz                 │
                       └──────────────┬────────────────┘
                                      │
                       ┌──────────────▼────────────────┐
                       │  Enrichment Pipeline           │
                       │                               │
                       │  1. CSV base records          │
                       │  2. Open-Meteo (live AQI)     │
                       │  3. TomTom (live traffic)     │
                       │  4. OSM (construction +       │
                       │         industrial zones)     │
                       └───────────────────────────────┘
```

### Monorepo Layout

```
/
├── artifacts/
│   ├── airguardian/          # React + Vite frontend
│   │   └── src/
│   │       ├── pages/        # home, dashboard, copilot, reports
│   │       ├── components/   # dashboard widgets, layout, ui kit
│   │       └── lib/          # api client, aqi helpers
│   └── api-server/
│       └── python/
│           └── app/
│               ├── routes/   # FastAPI routers
│               ├── services/ # attribution, forecast, recommendations,
│               │             # tomtom_traffic, osm_enricher, data_loader
│               └── data/     # delhi_demo_aqi.csv, ward geojson
├── lib/
│   ├── api-spec/             # OpenAPI spec + orval codegen config
│   ├── api-client-react/     # Generated React Query hooks
│   └── api-zod/              # Generated Zod schemas
└── .agents/memory/           # Agent cross-session memory
```

---

## Getting Started

### Prerequisites

- Node.js 20+ and pnpm 9+
- Python 3.11+ (via Nix in Replit)
- TomTom developer API key (free at [developer.tomtom.com](https://developer.tomtom.com))

### Environment Variables

| Variable | Required | Description |
|---|---|---|
| `TOMTOM_API_KEY` | Yes | TomTom Traffic Flow API key |
| `REALTIME_AQI_ENABLED` | No | Set to `false` to use CSV fallback only (default: `true`) |
| `REALTIME_CACHE_SECONDS` | No | AQI cache TTL in seconds (default: `600`) |
| `OSM_ENRICHMENT_ENABLED` | No | Enable OSM construction/industrial enrichment (default: `true`) |

### Running Locally (Replit)

Both services start automatically when you open the Repl:

```bash
# Frontend (React + Vite)
pnpm --filter @workspace/airguardian run dev

# Backend (Python FastAPI)
cd artifacts/api-server/python && uvicorn app.main:app --host 0.0.0.0 --port 8080 --reload
```

### API Codegen

After modifying `lib/api-spec/openapi.yaml`:

```bash
pnpm --filter @workspace/api-spec run codegen
```

This regenerates React Query hooks (`lib/api-client-react`) and Zod schemas (`lib/api-zod`).

---

## Key Design Decisions

- **No ML black box** — The attribution engine is a transparent formula. City officers can understand and challenge it.
- **Graceful fallback everywhere** — Every real-time data source has a CSV fallback. The app never fails silently.
- **Open-Meteo is free with no key** — The core AQI readings require zero credentials and have no rate limit. The trade-off is grid resolution, documented above.
- **Provenance travels with the data** — every field that can silently degrade to a CSV baseline reports which source it actually came from, and the UI shows it. A dashboard that can't distinguish a live reading from a frozen one is worse than no dashboard.
- **All city-local time is Asia/Kolkata** — rush-hour, night-burning, and forecast timestamps go through `services/clock.py`. A naive `datetime.now()` on a UTC host puts every hour-of-day decision 5.5 hours out.
- **TomTom free tier** — 2,500 req/day. At 12 wards × 15-min refresh = 1,152 req/day, well within limits.
- **OSM for static enrichment** — Construction and industrial zone data changes daily, not hourly, so a 24-hr cache is accurate enough and keeps Overpass API load minimal.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 7, Tailwind CSS v4, wouter, Recharts, Leaflet |
| Backend | Python 3.11, FastAPI 0.115, Uvicorn, pandas, scikit-learn |
| API contract | OpenAPI 3.1, Orval (codegen), Zod v3 |
| Monorepo | pnpm workspaces, TypeScript project references |
| Data | Open-Meteo, TomTom Traffic Flow, OpenStreetMap Overpass |
| Hosting | Replit (dev + production) |

---

## Limitations & Roadmap

- **Ward-level AQI is interpolated, not measured** — the ~11 km CAMS grid cannot resolve individual wards (see the resolution caveat above). The right fix is the CPCB CAAQMS station feed, which has ~40 real monitors across Delhi.
- **`fire_count` is static** — it drives the entire Waste Burning attribution but never changes. NASA FIRMS (VIIRS/MODIS active fire) offers a free API with a 3-hour latency and is the obvious replacement.
- **Construction score from OSM** — OSM tags for active construction in Delhi are sparse; Overpass is also frequently rate-limited or timing out, in which case the CSV baseline is kept and labelled as such. A more accurate source would be Delhi MCD building permit feeds or Sentinel-2 satellite change detection.
- **Forecast is a heuristic, not a trained model** — `forecast_service.py` is a hand-tuned emissions/ventilation formula. It has never been backtested against observed AQI, so the confidence bands are illustrative rather than statistical.
- **Static ward boundaries** — Ward geometry is from a geojson file. A live administrative boundary API would allow dynamic ward changes.
- **No authentication** — Designed as an internal tool. Adding Clerk or Replit Auth is the next step for multi-user deployments.
- **Mobile app** — A native Android/iOS companion app for field officers is the most impactful next feature.

---

## Contributing

PRs welcome. Please follow the existing code style:
- Python: type hints everywhere, Pydantic models for config
- TypeScript: strict mode, no `any`, component props typed explicitly
- New API routes: add to `lib/api-spec/openapi.yaml` first, then run codegen

---

## License

MIT
