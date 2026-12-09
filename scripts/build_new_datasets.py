import pandas as pd, numpy as np, json, os

df = pd.read_csv('../data/clean_rides.csv', parse_dates=['date'])
out_dir = '../data/dash2'
os.makedirs(out_dir, exist_ok=True)

completed = df[df['status'] == 'Completed'].copy()

# ---------- 1. Driver daily + hourly activity (top 15 drivers by revenue) ----------
driver_rev = completed.groupby('driver_id')['fare'].sum().sort_values(ascending=False)
top15 = driver_rev.head(15).index.tolist()

daily_rows = []
for d in top15:
    sub = completed[completed['driver_id'] == d]
    by_day = sub.groupby(sub['date'].dt.strftime('%Y-%m-%d')).agg(
        rides=('ride_id', 'count'), revenue=('fare', 'sum')
    ).reset_index().rename(columns={'date': 'day'})
    # fill missing days with 0 so the sparkline has a continuous 30-day axis
    all_days = pd.date_range(df['date'].min(), df['date'].max()).strftime('%Y-%m-%d')
    by_day = by_day.set_index(by_day.columns[0]).reindex(all_days, fill_value=0).reset_index()
    by_day.columns = ['day', 'rides', 'revenue']
    for _, r in by_day.iterrows():
        daily_rows.append({'driver_id': d, 'day': r['day'], 'rides': int(r['rides']), 'revenue': round(float(r['revenue']), 2)})

hourly_rows = []
fleet_cancel_by_hour = df.groupby('hour').apply(lambda g: (g['status'] != 'Completed').mean() * 100)
fleet_avg_cancel = (df['status'] != 'Completed').mean() * 100
for d in top15:
    sub_all = df[df['driver_id'] == d]  # includes cancellations for this driver's own rate
    sub_completed = sub_all[sub_all['status'] == 'Completed']
    for h in range(24):
        h_all = sub_all[sub_all['hour'] == h]
        h_completed = h_all[h_all['status'] == 'Completed']
        hourly_rows.append({
            'driver_id': d, 'hour': h,
            'rides': int(len(h_completed)),
        })
    driver_cancel_rate = (sub_all['status'] != 'Completed').mean() * 100 if len(sub_all) else 0
    # attach a summary row set separately below

driver_summary = []
for d in top15:
    sub_all = df[df['driver_id'] == d]
    cancel_rate = round((sub_all['status'] != 'Completed').mean() * 100, 1) if len(sub_all) else 0.0
    rev = round(float(driver_rev[d]), 2)
    rides = int((sub_all['status'] == 'Completed').sum())
    driver_summary.append({
        'driver_id': d, 'total_revenue': rev, 'completed_rides': rides,
        'cancel_rate_pct': cancel_rate, 'fleet_avg_cancel_rate_pct': round(fleet_avg_cancel, 1)
    })

with open(f'{out_dir}/driver_daily_activity.json', 'w') as f:
    json.dump({'rows': daily_rows, 'meta': [{'label': 'Source', 'value': 'clean_rides.csv, top 15 drivers by revenue'}]}, f)
with open(f'{out_dir}/driver_hourly_activity.json', 'w') as f:
    json.dump({'rows': hourly_rows, 'meta': [{'label': 'Source', 'value': 'clean_rides.csv, completed rides only'}]}, f)
with open(f'{out_dir}/driver_summary.json', 'w') as f:
    json.dump({'rows': driver_summary, 'meta': [{'label': 'Source', 'value': 'clean_rides.csv, top 15 drivers by revenue'}]}, f)

print('Driver datasets:', len(daily_rows), len(hourly_rows), len(driver_summary))

# ---------- 2. City x day_of_week x hour cancellation heatmap ----------
heat_rows = []
dow_order = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
for city in sorted(df['city'].unique()):
    for dow in dow_order:
        for h in range(24):
            sub = df[(df['city'] == city) & (df['day_of_week'] == dow) & (df['hour'] == h)]
            total = len(sub)
            cancels = int((sub['status'] != 'Completed').sum())
            rate = round((cancels / total) * 100, 1) if total else 0.0
            heat_rows.append({'city': city, 'day_of_week': dow, 'hour': h, 'total_requests': total, 'cancellations': cancels, 'cancel_rate_pct': rate})

with open(f'{out_dir}/city_hour_dow_heatmap.json', 'w') as f:
    json.dump({'rows': heat_rows, 'meta': [{'label': 'Source', 'value': 'clean_rides.csv, all statuses, grouped by city x day_of_week x hour'}]}, f)
print('Heatmap rows:', len(heat_rows))

# ---------- 3. 7-day demand forecast (simple moving-average + linear trend) ----------
daily_total = df.groupby(df['date'].dt.strftime('%Y-%m-%d')).size().reset_index(name='rides')
daily_total.columns = ['day', 'rides']
daily_total = daily_total.sort_values('day').reset_index(drop=True)

# fit a linear trend on the last 14 days, project 7 days ahead
last14 = daily_total.tail(14).reset_index(drop=True)
x = np.arange(len(last14))
y = last14['rides'].values
slope, intercept = np.polyfit(x, y, 1)
resid = y - (slope * x + intercept)
resid_std = float(np.std(resid))

forecast_rows = []
for _, r in daily_total.iterrows():
    forecast_rows.append({'day': r['day'], 'kind': 'historical', 'rides': int(r['rides']), 'pred_low': None, 'pred_high': None})

last_day = pd.to_datetime(daily_total['day'].iloc[-1])
for i in range(1, 8):
    xi = len(last14) - 1 + i
    pred = slope * xi + intercept
    day_str = (last_day + pd.Timedelta(days=i)).strftime('%Y-%m-%d')
    forecast_rows.append({
        'day': day_str, 'kind': 'forecast',
        'rides': round(float(pred), 1),
        'pred_low': round(float(max(0, pred - 1.28 * resid_std)), 1),
        'pred_high': round(float(pred + 1.28 * resid_std), 1)
    })

forecast_script = open(__file__).read()
with open(f'{out_dir}/demand_forecast.json', 'w') as f:
    json.dump({
        'rows': forecast_rows,
        'meta': [
            {'label': 'Method', 'value': 'Linear trend fit on last 14 days of daily ride volume (all statuses), projected 7 days ahead. Band = +/-1.28 std of in-sample residuals (~80% band). Not a trained ML model.'},
            {'label': 'build_new_datasets.py', 'value': forecast_script, 'type': 'code', 'lang': 'python'}
        ]
    }, f)
print('Forecast rows:', len(forecast_rows), 'slope:', slope)

# ---------- 4. Rider behavior: new vs repeat ----------
ride_counts = df.groupby('customer_id').size()
repeat_customers = set(ride_counts[ride_counts > 1].index)
df['rider_segment'] = df['customer_id'].apply(lambda c: 'Repeat' if c in repeat_customers else 'New')

seg_summary = []
for seg in ['New', 'Repeat']:
    sub = df[df['rider_segment'] == seg]
    total = len(sub)
    cancels = int((sub['status'] != 'Completed').sum())
    cancel_rate = round((cancels / total) * 100, 1) if total else 0.0
    completed_sub = sub[sub['status'] == 'Completed']
    avg_fare = round(float(completed_sub['fare'].mean()), 2) if len(completed_sub) else 0.0
    seg_summary.append({
        'segment': seg, 'total_rides': total, 'pct_of_rides': round(total / len(df) * 100, 1),
        'cancel_rate_pct': cancel_rate, 'avg_fare': avg_fare, 'unique_customers': int(sub['customer_id'].nunique())
    })

seg_by_city = []
for city in sorted(df['city'].unique()):
    for seg in ['New', 'Repeat']:
        sub = df[(df['city'] == city) & (df['rider_segment'] == seg)]
        total = len(sub)
        cancels = int((sub['status'] != 'Completed').sum())
        cancel_rate = round((cancels / total) * 100, 1) if total else 0.0
        seg_by_city.append({'city': city, 'segment': seg, 'total_rides': total, 'cancel_rate_pct': cancel_rate})

with open(f'{out_dir}/rider_segments.json', 'w') as f:
    json.dump({'rows': seg_summary, 'meta': [{'label': 'Method', 'value': 'A customer_id with >1 ride in the 30-day window is Repeat; exactly 1 ride is New. A simplification (no pre-window history), not a true lifetime-value cohort.'}]}, f)
with open(f'{out_dir}/rider_segments_by_city.json', 'w') as f:
    json.dump({'rows': seg_by_city, 'meta': [{'label': 'Method', 'value': 'Same new/repeat definition as rider_segments, split by city.'}]}, f)

print('Rider segments:', seg_summary)
