import { useMemo } from 'react'
import { ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useData } from '../lib/useData'
import { COLORS, fmtNum } from '../lib/colors'
import Insight from '../components/Insight'

export default function Forecast() {
  const { loading, error, data } = useData({
    forecast: '/data/dash2/demand_forecast.json',
  })

  const stats = useMemo(() => {
    if (!data.forecast) return null
    const rows = data.forecast.rows
    const historical = rows.filter((r) => r.kind === 'historical')
    const forecast = rows.filter((r) => r.kind === 'forecast')
    const last7Avg = historical.slice(-7).reduce((s, r) => s + r.rides, 0) / Math.min(7, historical.length)
    const forecastAvg = forecast.reduce((s, r) => s + r.rides, 0) / forecast.length
    return {
      forecast,
      last7Avg,
      forecastAvg,
      deltaPct: ((forecastAvg - last7Avg) / last7Avg) * 100,
      peakDay: [...forecast].sort((a, b) => b.rides - a.rides)[0],
    }
  }, [data])

  const forecastInsight = useMemo(() => {
    if (!stats) return null
    const avgBandWidth = stats.forecast.reduce((s, r) => s + (r.pred_high - r.pred_low), 0) / stats.forecast.length
    const bandPct = (avgBandWidth / stats.forecastAvg) * 100
    const direction = stats.deltaPct >= 0 ? 'rising' : 'easing'
    const confidence = bandPct < 20 ? 'fairly tight' : bandPct < 40 ? 'moderate' : 'wide'
    return `Demand is projected ${direction} ${Math.abs(stats.deltaPct).toFixed(1)}% relative to the trailing week, with a ${confidence} uncertainty band (±${(bandPct / 2).toFixed(0)}% around the point estimate) — treat this as a planning signal for driver incentives, not a guarantee, especially for the days furthest from today.`
  }, [stats])

  if (loading) return <div className="loading">Loading forecast…</div>
  if (error) return <div className="loading">Error: {error}</div>

  const method = data.forecast.meta?.find((m) => m.label === 'Method')?.value

  const chartData = data.forecast.rows.map((r) => ({
    ...r,
    band: r.pred_high !== null && r.pred_low !== null ? r.pred_high - r.pred_low : 0,
  }))

  return (
    <div className="page-enter">
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="section-title">7-day demand forecast</div>
        <div className="section-sub">{method}</div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <span className={`badge ${stats.deltaPct >= 0 ? 'positive' : 'warn'}`}>
            {stats.deltaPct >= 0 ? '▲' : '▼'} {Math.abs(stats.deltaPct).toFixed(1)}% vs trailing 7-day average
          </span>
          <span className="badge neutral">Peak forecast day: {stats.peakDay.day} ({fmtNum(Math.round(stats.peakDay.rides))} rides)</span>
        </div>
        {forecastInsight && <Insight>{forecastInsight}</Insight>}
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <ResponsiveContainer width="100%" height={340}>
          <ComposedChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--ro-border)" />
            <XAxis dataKey="day" fontSize={11} angle={-30} textAnchor="end" height={60} />
            <YAxis fontSize={12} />
            <Tooltip />
            <Legend />
            <Area dataKey="pred_low" stackId="band" stroke="none" fill="transparent" name="" legendType="none" />
            <Area dataKey="band" stackId="band" stroke="none" fill={COLORS.primary} fillOpacity={0.15} name="~80% band" />
            <Line type="monotone" dataKey="rides" stroke={COLORS.primary} strokeWidth={2.5} dot={false} name="Rides" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <div className="section-title">Forecast detail</div>
        <table>
          <thead><tr><th>Day</th><th>Predicted rides</th><th>Low (80% band)</th><th>High (80% band)</th></tr></thead>
          <tbody>
            {stats.forecast.map((r) => (
              <tr key={r.day}>
                <td>{r.day}</td>
                <td>{fmtNum(Math.round(r.rides))}</td>
                <td>{fmtNum(Math.round(r.pred_low))}</td>
                <td>{fmtNum(Math.round(r.pred_high))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
