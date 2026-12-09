import { useMemo } from 'react'
import { useData } from '../lib/useData'
import { fmtNum } from '../lib/colors'

export default function Methodology() {
  const { loading, error, data } = useData({
    revenue: '/data/dash/revenue_by_city.json',
    equity: '/data/dash/driver_equity.json',
    cancelHour: '/data/dash/cancel_rate_by_hour.json',
    segments: '/data/dash2/rider_segments.json',
  })

  const glance = useMemo(() => {
    if (!data.revenue) return null
    const totalRides = data.revenue.rows.reduce((s, r) => s + r.completed_rides, 0)
    const totalReq = data.cancelHour.rows.reduce((s, r) => s + r.total_requests, 0)
    const totalCustomers = data.segments.rows.reduce((s, r) => s + r.unique_customers, 0)
    return {
      totalReq,
      totalRides,
      cities: data.revenue.rows.length,
      drivers: data.equity.rows.length,
      customers: totalCustomers,
    }
  }, [data])

  return (
    <div className="page-enter">
      {!loading && !error && glance && (
        <div className="grid grid-4" style={{ marginBottom: 24 }}>
          <div className="card kpi">
            <div className="label">Total requests</div>
            <div className="value">{fmtNum(glance.totalReq)}</div>
          </div>
          <div className="card kpi">
            <div className="label">Completed rides</div>
            <div className="value">{fmtNum(glance.totalRides)}</div>
          </div>
          <div className="card kpi">
            <div className="label">Cities covered</div>
            <div className="value">{glance.cities}</div>
          </div>
          <div className="card kpi">
            <div className="label">Drivers / customers</div>
            <div className="value">{glance.drivers} / {fmtNum(glance.customers)}</div>
          </div>
        </div>
      )}

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="section-title">Data sources</div>
        <p className="section-sub">
          All data in this project is <strong>synthetic</strong>, generated with a seeded numpy
          random generator to mimic realistic ride-hailing patterns. It does not represent any
          real company, city, or individual.
        </p>
        <ul className="section-sub">
          <li><code>scripts/generate_data.py</code> — builds a deliberately messy raw export: duplicate rows, inconsistent city-name casing, missing distances, unassigned drivers, and a peak-hour cancellation bias.</li>
          <li><code>scripts/clean_data.py</code> — de-duplicates, normalizes casing, imputes missing distances by vehicle-type median, fills missing drivers as "UNASSIGNED", and derives date/hour/day-of-week/peak features.</li>
          <li><code>scripts/build_db.py</code> — loads cleaned data into SQLite and runs the six core business questions.</li>
          <li><code>scripts/build_new_datasets.py</code> — derives driver, heatmap, forecast, and rider-segment datasets from the cleaned data.</li>
        </ul>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="section-title">Methods & limitations</div>
        <ul className="section-sub">
          <li><strong>Forecast:</strong> a linear trend fit on the last 14 days of daily ride volume, projected 7 days ahead, with a ±1.28×residual-std band (~80% interval). This is a simple trend line, <em>not</em> a trained time-series model.</li>
          <li><strong>What-if simulator:</strong> an illustrative model — demand shifts rides linearly and a soft elasticity penalty discounts revenue as fares rise. Not calibrated against real price-elasticity data. The per-city breakdown assumes every city reacts identically to the sliders, which real markets rarely do.</li>
          <li><strong>Driver equity:</strong> Gini coefficient and Lorenz curve computed directly over completed-ride revenue per driver; the revenue-vs-rides scatter plots all 250 drivers in the dataset.</li>
          <li><strong>Rider segmentation:</strong> a customer with more than 1 ride in the 30-day window is "Repeat"; exactly 1 ride is "New." This is a simplification with no pre-window history, not a true lifetime-value cohort.</li>
          <li><strong>Driver deep-dives</strong> are limited to the top 15 drivers by revenue, for readability and performance.</li>
          <li><strong>Anomaly detection:</strong> a city × time-bucket is flagged when its cancellation rate exceeds 1.3× that city's overall baseline rate.</li>
          <li><strong>Heatmap "worst slots"</strong> filters out any day/hour combination with fewer than 5 requests, since cancel rates on tiny samples are noisy and not actionable.</li>
        </ul>
      </div>

      <div className="card">
        <div className="section-title">Tech stack (this standalone build)</div>
        <p className="section-sub">
          React + Vite front end, Recharts for charting, reading the same JSON datasets produced by
          the Python pipeline directly via <code>fetch()</code> — no backend server required beyond a
          static file server. The original dashboard (linked from the README) runs on Claude's
          Dashboard artifact runtime instead.
        </p>
      </div>
    </div>
  )
}
