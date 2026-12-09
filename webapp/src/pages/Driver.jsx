import { useMemo, useState } from 'react'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useData } from '../lib/useData'
import { COLORS, fmtCurrency, fmtPct, fmtNum } from '../lib/colors'
import AnimatedNumber from '../components/AnimatedNumber'
import Insight from '../components/Insight'

export default function Driver() {
  const { loading, error, data } = useData({
    summary: '/data/dash2/driver_summary.json',
    daily: '/data/dash2/driver_daily_activity.json',
    hourly: '/data/dash2/driver_hourly_activity.json',
  })
  const [driverId, setDriverId] = useState(null)

  const drivers = useMemo(() => data.summary?.rows ?? [], [data])
  const activeId = driverId || drivers[0]?.driver_id

  const summary = useMemo(() => drivers.find((d) => d.driver_id === activeId), [drivers, activeId])

  const rank = useMemo(() => {
    if (!summary) return null
    const sorted = [...drivers].sort((a, b) => b.total_revenue - a.total_revenue)
    return sorted.findIndex((d) => d.driver_id === activeId) + 1
  }, [drivers, summary, activeId])

  const fleetAvgRevenue = useMemo(() => {
    if (!drivers.length) return 0
    return drivers.reduce((s, d) => s + d.total_revenue, 0) / drivers.length
  }, [drivers])

  const comparisonChart = useMemo(() => {
    if (!summary) return []
    return [
      { name: `${summary.driver_id}`, revenue: summary.total_revenue },
      { name: 'Fleet avg (top 15)', revenue: fleetAvgRevenue },
    ]
  }, [summary, fleetAvgRevenue])

  const daily = useMemo(() => {
    if (!data.daily) return []
    return data.daily.rows.filter((r) => r.driver_id === activeId)
  }, [data, activeId])

  const hourly = useMemo(() => {
    if (!data.hourly) return []
    return data.hourly.rows.filter((r) => r.driver_id === activeId)
  }, [data, activeId])

  const bestDay = useMemo(() => {
    if (!daily.length) return null
    return [...daily].sort((a, b) => b.revenue - a.revenue)[0]
  }, [daily])

  const driverInsight = useMemo(() => {
    if (!summary || !hourly.length) return null
    const peakHour = [...hourly].sort((a, b) => b.rides - a.rides)[0]
    const revenueVsFleetPct = ((summary.total_revenue - fleetAvgRevenue) / fleetAvgRevenue) * 100
    const delta = summary.cancel_rate_pct - summary.fleet_avg_cancel_rate_pct
    const cancelWord = delta <= 0 ? 'better than' : 'worse than'
    return `${summary.driver_id} earns ${Math.abs(revenueVsFleetPct).toFixed(0)}% ${revenueVsFleetPct >= 0 ? 'above' : 'below'} the top-15 fleet average, with a cancel rate ${cancelWord} the fleet (${fmtPct(summary.fleet_avg_cancel_rate_pct)}), and is busiest around ${peakHour.hour}:00 — that hour is the one most worth protecting with incentives if this driver's reliability matters to a specific city or shift.`
  }, [summary, hourly, fleetAvgRevenue])

  if (loading) return <div className="loading">Loading driver view…</div>
  if (error) return <div className="loading">Error: {error}</div>
  if (!summary) return <div className="loading">No driver data.</div>

  const cancelDelta = summary.cancel_rate_pct - summary.fleet_avg_cancel_rate_pct

  return (
    <div className="page-enter">
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="control-row" style={{ marginBottom: 0 }}>
          <label>Driver</label>
          <select value={activeId} onChange={(e) => setDriverId(e.target.value)}>
            {drivers.map((d) => <option key={d.driver_id} value={d.driver_id}>{d.driver_id}</option>)}
          </select>
          <span className="section-sub" style={{ margin: 0 }}>Top 15 drivers by revenue</span>
        </div>
      </div>

      <div className="grid grid-4" style={{ marginBottom: 24 }}>
        <div className="card kpi">
          <div className="label">Driver</div>
          <div className="value">{summary.driver_id}</div>
          <span className="badge neutral">Rank #{rank} of {drivers.length} by revenue</span>
        </div>
        <div className="card kpi">
          <div className="label">Revenue</div>
          <div className="value"><AnimatedNumber value={summary.total_revenue} format={fmtCurrency} duration={400} /></div>
        </div>
        <div className="card kpi">
          <div className="label">Completed rides</div>
          <div className="value"><AnimatedNumber value={summary.completed_rides} format={(n) => fmtNum(Math.round(n))} duration={400} /></div>
        </div>
        <div className="card kpi">
          <div className="label">Cancel rate</div>
          <div className="value"><AnimatedNumber value={summary.cancel_rate_pct} format={fmtPct} duration={400} /></div>
          <span className={`badge ${cancelDelta <= 0 ? 'positive' : 'warn'}`}>
            {cancelDelta <= 0 ? '▼' : '▲'} {fmtPct(Math.abs(cancelDelta))} vs fleet avg ({fmtPct(summary.fleet_avg_cancel_rate_pct)})
          </span>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="section-title">Daily revenue (30 days)</div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--ro-border)" />
              <XAxis dataKey="day" fontSize={10} tick={false} />
              <YAxis fontSize={12} />
              <Tooltip formatter={(v) => fmtCurrency(v)} labelFormatter={(d) => d} />
              <Line type="monotone" dataKey="revenue" stroke={COLORS.primary} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="section-title">Rides by hour of day</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={hourly}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--ro-border)" />
              <XAxis dataKey="hour" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip />
              <Bar dataKey="rides" fill={COLORS.warn} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="section-title">Revenue vs. fleet average</div>
          <div className="section-sub">Compared to the average of the top 15 drivers shown here</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={comparisonChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--ro-border)" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip formatter={(v) => fmtCurrency(v)} />
              <Bar dataKey="revenue" fill={COLORS.accent} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="section-title">Best day (30-day window)</div>
          {bestDay && (
            <>
              <div className="kpi" style={{ marginBottom: 12 }}>
                <div className="label">{bestDay.day}</div>
                <div className="value">{fmtCurrency(bestDay.revenue)}</div>
                <div className="delta" style={{ color: 'var(--ro-text-muted)' }}>{fmtNum(bestDay.rides)} rides that day</div>
              </div>
              <div className="section-sub">
                That's {((bestDay.revenue / (summary.total_revenue / 30)) * 100 - 100).toFixed(0)}% above
                this driver's average daily revenue over the window.
              </div>
            </>
          )}
        </div>
      </div>

      {driverInsight && <Insight>{driverInsight}</Insight>}
    </div>
  )
}
