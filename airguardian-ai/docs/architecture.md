# AirGuardian AI Architecture

## Data Sources

- AQI data
- Weather
- Fire hotspots
- Roads/land use
- Vulnerability POIs

## Processing

- Data cleaning
- Feature engineering
- Grid/ward mapping

## AI Layer

- Forecasting engine
- Source attribution engine
- Recommendation engine
- Intervention simulator
- Advisory generator

## Backend

- FastAPI APIs
- Pydantic request and response validation
- Service layer for data, forecast, attribution, recommendations, simulation, advisory, and reports

## Frontend

- Next.js dashboard
- Map
- Charts
- Reports

## Future

- Supabase PostGIS
- Real-time CPCB/OpenAQ ingestion
- NASA FIRMS live integration
- Real atmospheric dispersion modelling
- Multi-city support
