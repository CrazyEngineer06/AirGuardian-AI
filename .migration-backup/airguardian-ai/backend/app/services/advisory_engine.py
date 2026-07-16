from app.services.data_loader import aqi_risk_level, get_location
from app.services.forecast_service import forecast_for_record


def generate_advisory(grid_id: str, language: str = "English") -> dict:
    record = get_location(grid_id)
    peak = max(forecast_for_record(record), key=lambda item: item["predicted_aqi"])
    risk = aqi_risk_level(peak["predicted_aqi"])
    ward = record["ward_name"]
    if language.lower().startswith("hin"):
        advisory = (
            f"{ward} mein agle 24 ghanton mein AQI {risk.lower()} star par reh sakta hai. "
            "Bachche, buzurg, outdoor workers aur asthma patients subah aur shaam ke peak hours mein bahar nikalne se bachen. "
            "Zaroori yatra par N95 mask ka upyog karein."
        )
        short_alert = f"{ward}: AQI {risk}. Peak hours mein outdoor activity kam rakhein."
    else:
        advisory = (
            f"Air quality in {ward} is expected to remain {risk.lower()} during the next peak window. "
            "Children, elderly people, outdoor workers, and people with asthma should avoid prolonged outdoor activity between 8 AM and 12 PM. "
            "Use an N95 mask if travel is necessary."
        )
        short_alert = f"{ward}: {risk} AQI expected. Reduce outdoor exposure during peak hours."
    return {
        "ward_name": ward,
        "risk_level": risk,
        "advisory": advisory,
        "short_alert": short_alert,
    }
