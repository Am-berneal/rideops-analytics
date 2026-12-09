import { useMemo } from 'react'
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { useData } from '../lib/useData'
import { COLORS } from '../lib/colors'
import { fmtCurrency, fmtNum, fmtPct } from '../lib/colors'
import AnimatedNumber from '../components/AnimatedNumber'

export default function Overview() {
  const { loading, error, data } = useData({
    revenue: '/data/dash/revenue_by_city.json',
    cancelHour: '/data/dash/cancel_rate_by_hour.json',
    anomalies: '/data/dash/city_timebucket_anomaly.json',
    topDrivers: '/data/dash/top_drivers.json',
    vehicleMix: '/data/dash/vehicle_mix.json',
    dayOfWeek: '/data/dash/day_of_week.json',
    unassigned: '/data/dash/unassigned_by_city.json',
  })

  const kpis = useMemo(() => {
    if (!data.revenue || !data.topDrivers) return null
    const revRows = data.revenue.rows
    const totalRevenue = revRows.reduce((s, r) => s + r.total_revenue, 0)
    const totalRides = revRows.reduce((s, r) => s + r.completed_rides, 0)
    const cancelRows = data.cancelHour.rows
    const totalReq = cancelRows.reduce((s, r) => s + r.total_requests, 0)
    const totalCancel = cancelRows.reduce((s, r) => s + r.cancellations, 0)
    const cancelRate = totalReq ? (totalCancel / totalReq) * 100 : 0
    return {
      totalRevenue, totalRides, cancelRate,
      activeDrivers: data.topDrivers.rows.length,
    }
  }, [data])

  const anomalies = useMemo(() => {
    if (!data.anomalies) return []
    return data.anomalies.rows
      .filter((r) => r.vs_baseline_ratio > 1.3)
      .sort((a, b) => b.vs_baseline_ratio - a.vs_baseline_ratio)
      .slice(0, 5)
  }, [data])

  const topDriver = useMemo(() => data.topDrivers?.rows?.[0], [data])
  const totalUnassigned = useMemo(
    () => data.unassigned?.rows.reduce((s, r) => s + r.unassigned_rides, 0) ?? 0,
    [data]
  )
  const bestCity = useMemo(() => {
    if (!data.revenue) return null
    return [...data.revenue.rows].sort((a, b) => b.total_revenue - a.total_revenue)[0]
  }, [data])

  if (loading) return <div className="loading">Loading overview…</div>
  if (error) return <div className="loading">Error: {error}</div>

  return (
    <div className="page-enter">
      <div className="grid grid-4" style={{ marginBottom: 24 }}>
        <div className="card kpi">
          <div className="label">Total Revenue</div>
          <div className="value"><AnimatedNumber value={kpis.totalRevenue} format={fmtCurrency} /></div>
        </div>
        <div className="card kpi">
          <div className="label">Completed Rides</div>
          <div className="value"><AnimatedNumber value={kpis.totalRides} format={(n) => fmtNum(Math.round(n))} /></div>
        </div>
        <div className="card kpi">
          <div className="label">Cancellation Rate</div>
          <div className="value"><AnimatedNumber value={kpis.cancelRate} format={fmtPct} /></div>
        </div>
        <div className="card kpi">
          <div className="label">Active Drivers</div>
          <div className="value"><AnimatedNumber value={kpis.activeDrivers} format={(n) => fmtNum(Math.round(n)) + '+'} /></div>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="section-title">Revenue by city</div>
          <div className="section-sub">Completed rides only, SQLite over rideops.db</div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.revenue.rows}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--ro-border)" />
              <XAxis dataKey="city" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip formatter={(v) => fmtCurrency(v)} />
              <Bar dataKey="total_revenue" fill={COLORS.primary} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="section-title">Cancellation rate by hour</div>
          <div className="section-sub">Peak-hour driver-availability gap</div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={data.cancelHour.rows}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--ro-border)" />
              <XAxis dataKey="hour" fontSize={12} />
              <YAxis fontSize={12} unit="%" />
              <Tooltip formatter={(v) => fmtPct(v)} labelFormatter={(h) => `Hour ${h}:00`} />
              <Line type="monotone" dataKey="cancel_rate_pct" stroke={COLORS.warn} strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="section-title">Anomaly alerts</div>
        <div className="section-sub">City × time-bucket cancellation rate &gt;1.3× that city's baseline</div>
        <div className="alert-list">
          {anomalies.length === 0 && <div className="section-sub">No anomalies above threshold.</div>}
          {anomalies.map((a, i) => (
            <div className="alert-item" key={i}>
              <span>
                <strong>{a.city}</strong> · {a.time_bucket.replace('_', ' ')} — cancel rate {fmtPct(a.cancel_rate_pct)}
                {' '}vs baseline {fmtPct(a.baseline_cancel_rate_pct)}
              </span>
              <span className="badge warn">{a.vs_baseline_ratio.toFixed(2)}×</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="section-title">Vehicle type mix</div>
          <div className="section-sub">Share of completed rides and average fare by vehicle type</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data.vehicleMix.rows} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--ro-border)" />
              <XAxis type="number" fontSize={12} unit="%" />
              <YAxis type="category" dataKey="vehicle_type" fontSize={12} width={60} />
              <Tooltip formatter={(v, name) => (name === 'pct_of_total' ? fmtPct(v) : v)} />
              <Bar dataKey="pct_of_total" fill={COLORS.accent} radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="section-title">Demand by day of week</div>
          <div className="section-sub">Total rides requested vs. completion rate</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data.dayOfWeek.rows}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--ro-border)" />
              <XAxis dataKey="day_of_week" fontSize={11} tickFormatter={(d) => d.slice(0, 3)} />
              <YAxis fontSize={12} />
              <Tooltip />
              <Bar dataKey="total_rides" fill={COLORS.primary} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="section-title">Spotlight</div>
          <div className="section-sub">Quick standouts from this period</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {topDriver && (
              <div className="alert-item" style={{ borderLeftColor: 'var(--ro-positive)' }}>
                <span>🏆 Top driver <strong>{topDriver.driver_id}</strong> — {fmtCurrency(topDriver.revenue_generated)} across {fmtNum(topDriver.completed_rides)} rides</span>
              </div>
            )}
            {bestCity && (
              <div className="alert-item" style={{ borderLeftColor: 'var(--ro-accent)' }}>
                <span>📍 Highest-revenue city <strong>{bestCity.city}</strong> — {fmtCurrency(bestCity.total_revenue)}, avg fare {fmtCurrency(bestCity.avg_fare)}</span>
              </div>
            )}
            <div className="alert-item" style={{ borderLeftColor: 'var(--ro-warn)' }}>
              <span>⚠️ {fmtNum(totalUnassigned)} completed-or-not rides had no driver assigned — see breakdown</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="section-title">Unassigned rides by city</div>
          <div className="section-sub">Data-quality / operational-gap flag</div>
          <table>
            <thead>
              <tr><th>City</th><th>Unassigned rides</th></tr>
            </thead>
            <tbody>
              {data.unassigned.rows
                .sort((a, b) => b.unassigned_rides - a.unassigned_rides)
                .map((r) => (
                  <tr key={r.city}>
                    <td>{r.city}</td>
                    <td>{r.unassigned_rides}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
