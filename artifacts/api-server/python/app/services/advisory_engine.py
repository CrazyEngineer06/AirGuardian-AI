from datetime import datetime

from app.services.data_loader import aqi_risk_level, get_location
from app.services.forecast_service import forecast_for_record


def generate_advisory(grid_id: str, language: str = "English") -> dict:
    record = get_location(grid_id)
    peak = max(forecast_for_record(record), key=lambda item: item["predicted_aqi"])
    risk = aqi_risk_level(peak["predicted_aqi"])
    ward = record["ward_name"]

    # Name the window this ward's forecast actually peaks in, not a fixed
    # morning slot — the peak moves with wind, hour, and source mix.
    peak_start = datetime.fromisoformat(peak["timestamp"])
    peak_end = peak_start.replace(hour=(peak_start.hour + 3) % 24)
    window = f"{peak_start.strftime('%I %p').lstrip('0')} and {peak_end.strftime('%I %p').lstrip('0')}"

    # Accept the display name ("Hindi", what the UI sends) and the ISO 639-1
    # code ("hi"); anything unrecognised falls back to English.
    normalized = language.strip().lower()
    if normalized in {"hi", "hin"} or normalized.startswith("hindi"):
        advisory = (
            f"{ward} mein agle 24 ghanton mein AQI {risk.lower()} star par reh sakta hai. "
            f"Bachche, buzurg, outdoor workers aur asthma patients {window} ke beech bahar nikalne se bachen. "
            "Zaroori yatra par N95 mask ka upyog karein."
        )
        short_alert = f"{ward}: AQI {risk}. {window} ke beech outdoor activity kam rakhein."
    else:
        advisory = (
            f"Air quality in {ward} is expected to remain {risk.lower()} during the next peak window. "
            f"Children, elderly people, outdoor workers, and people with asthma should avoid prolonged outdoor activity between {window}. "
            "Use an N95 mask if travel is necessary."
        )
        short_alert = f"{ward}: {risk} AQI expected. Reduce outdoor exposure between {window}."
    return {
        "ward_name": ward,
        "risk_level": risk,
        "advisory": advisory,
        "short_alert": short_alert,
    }
