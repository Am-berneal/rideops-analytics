"""
RideOps Analytics - data cleaning pipeline.

Reads ../data/raw_rides.csv (messy synthetic export) and writes
../data/clean_rides.csv, applying:
  - de-duplication on ride_id
  - city-name casing normalization (title case)
  - median-by-vehicle-type imputation for missing distance_km
  - "UNASSIGNED" fill for missing driver_id
  - derived columns: date, hour, day_of_week, is_peak

Run: python3 clean_data.py
Output: ../data/clean_rides.csv
"""
import pandas as pd

PEAK_HOURS = {7, 8, 9, 17, 18, 19, 20}


def load_raw(path="../data/raw_rides.csv"):
    return pd.read_csv(path, parse_dates=["datetime"])


def clean(df):
    df = df.copy()

    # 1. drop exact duplicate ride_ids, keep first occurrence
    before = len(df)
    df = df.drop_duplicates(subset="ride_id", keep="first")
    print(f"Removed {before - len(df)} duplicate rows")

    # 2. normalize city casing (export had ~8% uppercase city names)
    df["city"] = df["city"].str.strip().str.title()

    # 3. impute missing distance_km with the median for that vehicle_type
    df["distance_km"] = df.groupby("vehicle_type")["distance_km"].transform(
        lambda s: s.fillna(s.median())
    )

    # 4. fill missing driver_id (rides that never got assigned a driver)
    df["driver_id"] = df["driver_id"].fillna("UNASSIGNED")

    # 5. derive time-based columns used throughout the SQL + dashboard
    df["date"] = df["datetime"].dt.date
    df["hour"] = df["datetime"].dt.hour
    df["day_of_week"] = df["datetime"].dt.day_name()
    df["is_peak"] = df["hour"].isin(PEAK_HOURS)

    return df.reset_index(drop=True)


if __name__ == "__main__":
    raw = load_raw()
    cleaned = clean(raw)
    cleaned.to_csv("../data/clean_rides.csv", index=False)
    print(f"Wrote {len(cleaned)} rows to ../data/clean_rides.csv")
    print(f"Unassigned driver rows: {(cleaned['driver_id'] == 'UNASSIGNED').sum()}")
