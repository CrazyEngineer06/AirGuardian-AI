from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split


FEATURES = ["current_aqi", "pm25", "pm10", "no2", "so2", "humidity", "wind_speed", "road_density", "industrial_score", "construction_score", "fire_count", "is_rush_hour"]


def main() -> None:
    data_path = Path(__file__).resolve().parents[1] / "data" / "delhi_demo_aqi.csv"
    df = pd.read_csv(data_path)
    rng = np.random.default_rng(42)
    rows = []
    for _, row in df.iterrows():
        for hour_offset in range(1, 73):
            synthetic = row.copy()
            synthetic["is_rush_hour"] = int((row["hour"] + hour_offset) % 24 in {7, 8, 9, 18, 19, 20})
            target = (
                row["current_aqi"]
                + synthetic["is_rush_hour"] * 18
                + max(0, 3 - row["wind_speed"]) * 10
                + row["fire_count"] * 6
                + row["industrial_score"] * 14
                + rng.normal(0, 9)
            )
            synthetic["target_aqi"] = max(40, target)
            rows.append(synthetic)
    expanded = pd.DataFrame(rows)
    train, test = train_test_split(expanded, test_size=0.25, random_state=7)
    model = RandomForestRegressor(n_estimators=120, random_state=7, min_samples_leaf=3)
    model.fit(train[FEATURES], train["target_aqi"])
    output_path = Path(__file__).resolve().parent / "model.pkl"
    joblib.dump({"model": model, "features": FEATURES}, output_path)
    print(f"Saved model to {output_path}")


if __name__ == "__main__":
    main()
