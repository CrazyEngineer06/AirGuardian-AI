from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import mean_absolute_error, mean_squared_error


def main() -> None:
    data_path = Path(__file__).resolve().parents[1] / "data" / "delhi_demo_aqi.csv"
    model_path = Path(__file__).resolve().parent / "model.pkl"
    if not model_path.exists():
        print("model.pkl not found. Run train_model.py first.")
        return
    bundle = joblib.load(model_path)
    df = pd.read_csv(data_path)
    target = df["current_aqi"] + df["is_rush_hour"] * 16 + np.maximum(0, 3 - df["wind_speed"]) * 10 + df["fire_count"] * 6
    predictions = bundle["model"].predict(df[bundle["features"]])
    persistence = df["current_aqi"]
    print(f"Model RMSE: {mean_squared_error(target, predictions, squared=False):.2f}")
    print(f"Model MAE: {mean_absolute_error(target, predictions):.2f}")
    print(f"Persistence baseline RMSE: {mean_squared_error(target, persistence, squared=False):.2f}")
    print(f"Persistence baseline MAE: {mean_absolute_error(target, persistence):.2f}")


if __name__ == "__main__":
    main()
