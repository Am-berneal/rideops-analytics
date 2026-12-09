import { useMemo, useState } from 'react'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useData } from '../lib/useData'
import { COLORS, fmtCurrency, fmtPct } from '../lib/colors'
import AnimatedNumber from '../components/AnimatedNumber'

export default function Simulator() {
  const { loading, error, data } = useData({
    revenue: '/data/dash/revenue_by_city.json',
    cancelHour: '/data/dash/cancel_rate_by_hour.json',
  })
  const [fareMult, setFareMult] = useState(1.0)
  const [demandShift, setDemandShift] = useState(0)

  const projection = useMemo(() => {
    if (!data.revenue) return null
    const baseRevenue = data.revenue.rows.reduce((s, r) => s + r.total_revenue, 0)
    const baseRides = data.revenue.rows.reduce((s, r) => s + r.completed_rides, 0)

    // simple, clearly-labeled what-if model (not a trained elasticity model):
    // demand shifts rides linearly, fare multiplier scales fare directly,
    // with a soft demand-elasticity penalty when fares rise a lot.
    const elasticityPenalty = fareMult > 1 ? 1 - (fareMult - 1) * 0.35 : 1 + (1 - fareMult) * 0.15
    const projectedRides = Math.max(0, baseRides * (1 + demandShift / 100) * elasticityPenalty)
    const projectedRevenue = projectedRides * (baseRevenue / baseRides) * fareMult

    return {
      baseRevenue, baseRides, projectedRevenue, projectedRides,
      deltaRevenuePct: ((projectedRevenue - baseRevenue) / baseRevenue) * 100,
    }
  }, [data, fareMult, demandShift])

  const chartData = useMemo(() => {
    if (!projection) return []
    return [
      { name: 'Current', revenue: projection.baseRevenue },
      { name: 'Projected', revenue: projection.projectedRevenue },
    ]
  }, [projection])

  // per-city projection, assuming each city's revenue scales by the same factors
  const perCity = useMemo(() => {
    if (!data.revenue) return []
    const elasticityPenalty = fareMult > 1 ? 1 - (fareMult - 1) * 0.35 : 1 + (1 - fareMult) * 0.15
    return data.revenue.rows.map((r) => {
      const projRides = r.completed_rides * (1 + demandShift / 100) * elasticityPenalty
      const projRevenue = projRides * r.avg_fare * fareMult
      return {
        city: r.city,
        current: r.total_revenue,
        projected: projRevenue,
        deltaPct: ((projRevenue - r.total_revenue) / r.total_revenue) * 100,
      }
    })
  }, [data, fareMult, demandShift])

  // sensitivity curve: projected revenue across a range of fare multipliers, holding demand shift fixed
  const sensitivity = useMemo(() => {
    if (!data.revenue) return []
    const baseRevenue = data.revenue.rows.reduce((s, r) => s + r.total_revenue, 0)
    const baseRides = data.revenue.rows.reduce((s, r) => s + r.completed_rides, 0)
    const points = []
    for (let m = 0.7; m <= 1.5; m += 0.05) {
      const penalty = m > 1 ? 1 - (m - 1) * 0.35 : 1 + (1 - m) * 0.15
      const rides = baseRides * (1 + demandShift / 100) * penalty
      const revenue = rides * (baseRevenue / baseRides) * m
      points.push({ mult: m.toFixed(2), revenue })
    }
    return points
  }, [data, demandShift])

  if (loading) return <div className="loading">Loading simulator…</div>
  if (error) return <div className="loading">Error: {error}</div>

  return (
    <div className="page-enter">
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="section-title">What-if revenue simulator</div>
        <div className="section-sub">
          Adjust a fare multiplier and a demand shift to see a projected revenue impact.
          This is a simple illustrative model (linear demand shift + a soft fare-elasticity penalty),
          not a trained forecasting model — see the Methodology tab.
        </div>

        <div className="control-row">
          <label>Fare multiplier</label>
          <input
            type="range" min="0.7" max="1.5" step="0.01"
            value={fareMult} onChange={(e) => setFareMult(parseFloat(e.target.value))}
          />
          <span className="slider-value">{fareMult.toFixed(2)}×</span>
        </div>

        <div className="control-row">
          <label>Demand shift</label>
          <input
            type="range" min="-30" max="30" step="1"
            value={demandShift} onChange={(e) => setDemandShift(parseInt(e.target.value))}
          />
          <span className="slider-value">{demandShift > 0 ? '+' : ''}{demandShift}%</span>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card kpi">
          <div className="label">Projected revenue</div>
          <div className="value"><AnimatedNumber value={projection.projectedRevenue} format={fmtCurrency} duration={350} /></div>
          <div className={`delta ${projection.deltaRevenuePct >= 0 ? 'up' : 'down'}`}>
            {projection.deltaRevenuePct >= 0 ? '▲' : '▼'} {fmtPct(Math.abs(projection.deltaRevenuePct))} vs current
          </div>
        </div>
        <div className="card kpi">
          <div className="label">Projected completed rides</div>
          <div className="value"><AnimatedNumber value={projection.projectedRides} format={(n) => Math.round(n).toLocaleString('en-IN')} duration={350} /></div>
          <div className="delta" style={{ color: 'var(--ro-text-muted)' }}>
            current: {Math.round(projection.baseRides).toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="section-title">Revenue — current vs projected</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--ro-border)" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip formatter={(v) => fmtCurrency(v)} />
              <Legend />
              <Bar dataKey="revenue" fill={COLORS.primary} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="section-title">Sensitivity: revenue vs fare multiplier</div>
          <div className="section-sub">At the current demand shift ({demandShift > 0 ? '+' : ''}{demandShift}%)</div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={sensitivity}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--ro-border)" />
              <XAxis dataKey="mult" fontSize={11} />
              <YAxis fontSize={12} />
              <Tooltip formatter={(v) => fmtCurrency(v)} labelFormatter={(m) => `${m}×`} />
              <Line type="monotone" dataKey="revenue" stroke={COLORS.accent} strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="section-title">Projected impact by city</div>
        <div className="section-sub">Assumes each city responds to the same fare/demand sliders</div>
        <table>
          <thead>
            <tr><th>City</th><th>Current revenue</th><th>Projected revenue</th><th>Change</th></tr>
          </thead>
          <tbody>
            {perCity.map((c) => (
              <tr key={c.city}>
                <td>{c.city}</td>
                <td>{fmtCurrency(c.current)}</td>
                <td>{fmtCurrency(c.projected)}</td>
                <td>
                  <span className={`badge ${c.deltaPct >= 0 ? 'positive' : 'warn'}`}>
                    {c.deltaPct >= 0 ? '▲' : '▼'} {fmtPct(Math.abs(c.deltaPct))}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
