import { useMemo } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  ScatterChart, Scatter, ZAxis,
} from 'recharts'
import { useData } from '../lib/useData'
import { COLORS, fmtCurrency, fmtNum } from '../lib/colors'
import Insight from '../components/Insight'

export default function Equity() {
  const { loading, error, data } = useData({
    lorenz: '/data/dash/driver_lorenz.json',
    equity: '/data/dash/driver_equity.json',
    topDrivers: '/data/dash/top_drivers.json',
  })

  const gini = useMemo(() => {
    if (!data.equity) return null
    const row = data.equity.meta?.find((m) => m.label === 'Gini coefficient')
    return row ? row.value : null
  }, [data])

  const chartData = useMemo(() => {
    if (!data.lorenz) return []
    return data.lorenz.rows.map((r) => ({
      ...r,
      equality: r.cum_drivers_pct,
    }))
  }, [data])

  const distribution = useMemo(() => {
    if (!data.equity) return []
    return data.equity.rows.map((r) => ({
      driver_id: r.driver_id,
      completed_rides: r.completed_rides,
      revenue: r.revenue,
    }))
  }, [data])

  const quartiles = useMemo(() => {
    if (!data.equity) return null
    const sorted = [...data.equity.rows].sort((a, b) => a.revenue - b.revenue)
    const total = sorted.reduce((s, r) => s + r.revenue, 0)
    const n = sorted.length
    const bottom50 = sorted.slice(0, Math.floor(n * 0.5)).reduce((s, r) => s + r.revenue, 0)
    const top10 = sorted.slice(Math.floor(n * 0.9)).reduce((s, r) => s + r.revenue, 0)
    return {
      bottom50Pct: (bottom50 / total) * 100,
      top10Pct: (top10 / total) * 100,
      driverCount: n,
    }
  }, [data])

  const giniInsight = useMemo(() => {
    if (gini === null || !quartiles) return null
    const level = gini < 0.2 ? 'relatively even' : gini < 0.35 ? 'moderately concentrated' : 'highly concentrated'
    return `A Gini of ${gini.toFixed(2)} is ${level} for a gig workforce — the top 10% of drivers earn ${quartiles.top10Pct.toFixed(0)}% of all revenue while the bottom 50% earn only ${quartiles.bottom50Pct.toFixed(0)}%, which suggests revenue depends heavily on things like hours logged and city coverage rather than being spread evenly by chance.`
  }, [gini, quartiles])

  const scatterInsight = useMemo(() => {
    if (!distribution.length) return null
    const sorted = [...distribution].sort((a, b) => b.revenue - a.revenue)
    const top = sorted[0]
    const avgFarePerRide = top.revenue / top.completed_rides
    const fleetAvgFare = distribution.reduce((s, d) => s + d.revenue, 0) / distribution.reduce((s, d) => s + d.completed_rides, 0)
    const relation = avgFarePerRide > fleetAvgFare
      ? 'earns more per ride than the fleet average — not just driving more hours, but landing higher-value trips'
      : 'earns close to the fleet average per ride — their lead comes mostly from ride volume, not fare premium'
    return `The top earner (${top.driver_id}) ${relation}.`
  }, [distribution])

  if (loading) return <div className="loading">Loading equity view…</div>
  if (error) return <div className="loading">Error: {error}</div>

  return (
    <div className="page-enter">
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="section-title">Driver revenue equity</div>
        <div className="section-sub">
          Lorenz curve: cumulative % of drivers (sorted low → high revenue) vs cumulative % of revenue earned.
          A curve closer to the diagonal means revenue is spread more evenly across the driver base.
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <span className="badge neutral">Gini coefficient: {gini !== null ? gini.toFixed(4) : '—'}</span>
          {quartiles && (
            <>
              <span className="badge neutral">Bottom 50% of drivers earn {quartiles.bottom50Pct.toFixed(1)}% of revenue</span>
              <span className="badge neutral">Top 10% of drivers earn {quartiles.top10Pct.toFixed(1)}% of revenue</span>
              <span className="badge neutral">{fmtNum(quartiles.driverCount)} drivers total</span>
            </>
          )}
        </div>
        {giniInsight && <Insight>{giniInsight}</Insight>}
      </div>

      <div className="grid grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="section-title">Lorenz curve</div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--ro-border)" />
              <XAxis dataKey="cum_drivers_pct" unit="%" fontSize={12} />
              <YAxis unit="%" fontSize={12} />
              <Tooltip formatter={(v) => v.toFixed(1) + '%'} />
              <Legend />
              <Line type="monotone" dataKey="equality" name="Perfect equality" stroke="#B9B7C9" strokeDasharray="4 4" dot={false} />
              <Line type="monotone" dataKey="cum_revenue_pct" name="Actual revenue share" stroke={COLORS.primary} strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="section-title">Revenue vs. rides, all drivers</div>
          <div className="section-sub">Each point is one driver (n={distribution.length})</div>
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--ro-border)" />
              <XAxis type="number" dataKey="completed_rides" name="Completed rides" fontSize={12} />
              <YAxis type="number" dataKey="revenue" name="Revenue" fontSize={12} />
              <ZAxis range={[20, 20]} />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                formatter={(v, name) => (name === 'revenue' ? fmtCurrency(v) : v)}
              />
              <Scatter data={distribution} fill={COLORS.accent} fillOpacity={0.6} />
            </ScatterChart>
          </ResponsiveContainer>
          {scatterInsight && <Insight>{scatterInsight}</Insight>}
        </div>
      </div>

      <div className="card">
        <div className="section-title">Top 10 drivers by revenue</div>
        <table>
          <thead>
            <tr><th>Driver</th><th>Completed rides</th><th>Revenue</th><th>Avg fare/ride</th></tr>
          </thead>
          <tbody>
            {data.topDrivers.rows.map((d) => (
              <tr key={d.driver_id}>
                <td>{d.driver_id}</td>
                <td>{fmtNum(d.completed_rides)}</td>
                <td>{fmtCurrency(d.revenue_generated)}</td>
                <td>{fmtCurrency(d.avg_fare_per_ride)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
