"""
RideOps Analytics - synthetic raw data generator.

Produces data/raw_rides.csv: a deliberately messy ride-hailing export
(6000 real rides + 40 injected duplicate rows), used as the starting
point for the cleaning -> SQL -> dashboard pipeline.

Messiness injected on purpose, to mirror a real-world export:
  - 40 duplicate rows
  - ~8% of city names in uppercase (inconsistent casing)
  - ~3% missing distance_km
  - 25 rides with a missing driver_id (shows up downstream as "UNASSIGNED")
  - Peak-hour cancellation bias (evening peak + late night cancel more)
  - Gamma-distributed ride distances (realistic right-skew, not uniform)

Run: python3 generate_data.py
Output: ../data/raw_rides.csv
"""
import numpy as np
import pandas as pd
from datetime import datetime, timedelta

SEED = 42
N_RIDES = 6000
N_DUPLICATES = 40
CITIES = ["Mumbai", "Delhi", "Bengaluru", "Hyderabad", "Pune"]
VEHICLE_TYPES = ["Mini", "Sedan", "SUV", "Auto", "Bike"]
PAYMENT_TYPES = ["Wallet", "Card", "Cash", "UPI"]
N_DRIVERS = 250
N_CUSTOMERS = 1800
WINDOW_DAYS = 30
START_DATE = datetime(2026, 9, 1)

rng = np.random.default_rng(SEED)


def random_datetime_with_peak_bias():
    day_offset = rng.integers(0, WINDOW_DAYS)
    # weight hours so 7-9am and 5-8pm are denser, matching real ride-hailing demand
    hour_weights = np.ones(24)
    hour_weights[[7, 8, 9]] = 3.0
    hour_weights[[17, 18, 19, 20]] = 3.5
    hour_weights[[23, 0, 1, 2]] = 1.3
    hour_weights /= hour_weights.sum()
    hour = rng.choice(24, p=hour_weights)
    minute = rng.integers(0, 60)
    return START_DATE + timedelta(days=int(day_offset), hours=int(hour), minutes=int(minute))


def status_for_hour(hour):
    # baseline cancel probability, boosted in peak-evening + late-night buckets
    is_peak_evening = hour in (17, 18, 19, 20)
    is_late_night = hour in (23, 0, 1, 2)
    base_cancel_p = 0.16
    if is_peak_evening or is_late_night:
        base_cancel_p = 0.16 * rng.uniform(1.25, 1.6)  # the anomaly the dashboard surfaces
    r = rng.random()
    if r < base_cancel_p * 0.55:
        return "Cancelled by Customer"
    elif r < base_cancel_p * 0.9:
        return "Cancelled by Driver"
    elif r < base_cancel_p:
        return "No Show"
    return "Completed"


def gamma_distance():
    # right-skewed distance distribution: lots of short hops, a tail of longer trips
    return round(float(rng.gamma(shape=2.2, scale=2.3)) + 0.5, 1)


def fare_for(distance_km, vehicle_type, status):
    if status != "Completed":
        return 0.0
    base = {"Mini": 10, "Sedan": 14, "SUV": 18, "Auto": 7, "Bike": 5}[vehicle_type]
    per_km = {"Mini": 11, "Sedan": 16, "SUV": 21, "Auto": 8, "Bike": 6}[vehicle_type]
    surge = rng.uniform(0.95, 1.35)
    return round((base + per_km * distance_km) * surge, 2)


def build_rides():
    rows = []
    for i in range(N_RIDES):
        dt = random_datetime_with_peak_bias()
        city = rng.choice(CITIES)
        vehicle_type = rng.choice(VEHICLE_TYPES, p=[0.30, 0.28, 0.12, 0.20, 0.10])
        status = status_for_hour(dt.hour)
        distance_km = gamma_distance()
        fare = fare_for(distance_km, vehicle_type, status)
        driver_id = f"DRV{rng.integers(0, N_DRIVERS):04d}"
        customer_id = f"CUS{rng.integers(0, N_CUSTOMERS):05d}"
        payment_type = rng.choice(PAYMENT_TYPES) if status == "Completed" else None
        rows.append({
            "ride_id": f"R{100000 + i}",
            "datetime": dt.strftime("%Y-%m-%d %H:%M:%S"),
            "city": city,
            "driver_id": driver_id,
            "customer_id": customer_id,
            "vehicle_type": vehicle_type,
            "distance_km": distance_km,
            "fare": fare,
            "status": status,
            "payment_type": payment_type,
        })
    return pd.DataFrame(rows)


def inject_mess(df):
    df = df.copy()

    # ~8% of rows get an uppercase city name
    upper_mask = rng.random(len(df)) < 0.08
    df.loc[upper_mask, "city"] = df.loc[upper_mask, "city"].str.upper()

    # ~3% missing distance_km
    miss_dist_mask = rng.random(len(df)) < 0.03
    df.loc[miss_dist_mask, "distance_km"] = np.nan

    # 25 rides with a missing driver_id
    missing_driver_idx = rng.choice(df.index, size=25, replace=False)
    df.loc[missing_driver_idx, "driver_id"] = None

    # 40 duplicate rows, appended and shuffled in
    dup_idx = rng.choice(df.index, size=N_DUPLICATES, replace=False)
    dupes = df.loc[dup_idx]
    df = pd.concat([df, dupes], ignore_index=True)
    df = df.sample(frac=1, random_state=SEED).reset_index(drop=True)
    return df


if __name__ == "__main__":
    rides = build_rides()
    rides = inject_mess(rides)
    rides.to_csv("../data/raw_rides.csv", index=False)
    print(f"Wrote {len(rides)} rows to ../data/raw_rides.csv")
    print(rides["status"].value_counts())
