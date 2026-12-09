-- RideOps Analytics: Business Question Queries
-- Run against data/rideops.db (SQLite)

-- Q1: Revenue and ride volume by city (completed rides only)
SELECT
    city,
    COUNT(*) AS completed_rides,
    ROUND(SUM(fare), 2) AS total_revenue,
    ROUND(AVG(fare), 2) AS avg_fare
FROM rides
WHERE status = 'Completed'
GROUP BY city
ORDER BY total_revenue DESC;

-- Q2: Cancellation rate by hour of day (peak-hour driver-availability gap)
SELECT
    hour,
    COUNT(*) AS total_requests,
    SUM(CASE WHEN status LIKE 'Cancelled%' THEN 1 ELSE 0 END) AS cancellations,
    ROUND(100.0 * SUM(CASE WHEN status LIKE 'Cancelled%' THEN 1 ELSE 0 END) / COUNT(*), 1) AS cancel_rate_pct
FROM rides
GROUP BY hour
ORDER BY hour;

-- Q3: Top 10 drivers by completed rides and revenue generated
SELECT
    driver_id,
    COUNT(*) AS completed_rides,
    ROUND(SUM(fare), 2) AS revenue_generated,
    ROUND(AVG(fare), 2) AS avg_fare_per_ride
FROM rides
WHERE status = 'Completed' AND driver_id != 'UNASSIGNED'
GROUP BY driver_id
ORDER BY revenue_generated DESC
LIMIT 10;

-- Q4: Vehicle type mix -- rides and average fare
SELECT
    vehicle_type,
    COUNT(*) AS total_rides,
    ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM rides), 1) AS pct_of_total,
    ROUND(AVG(fare), 2) AS avg_fare
FROM rides
WHERE status = 'Completed'
GROUP BY vehicle_type
ORDER BY total_rides DESC;

-- Q5: Day-of-week demand pattern
SELECT
    day_of_week,
    COUNT(*) AS total_rides,
    SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completed,
    ROUND(100.0 * SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) / COUNT(*), 1) AS completion_rate_pct
FROM rides
GROUP BY day_of_week
ORDER BY total_rides DESC;

-- Q6: Unassigned-driver rides (data quality / operational gap flag)
SELECT
    city,
    COUNT(*) AS unassigned_rides
FROM rides
WHERE driver_id = 'UNASSIGNED'
GROUP BY city
ORDER BY unassigned_rides DESC;
