import { useMemo, useState } from 'react'
import { useData } from '../lib/useData'
import { fmtPct, fmtNum } from '../lib/colors'
import Insight from '../components/Insight'

const DOW = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function colorForRate(rate, max) {
  const t = Math.min(1, rate / (max || 1))
  const r = Math.round(238 + (234 - 238) * t)
  const g = Math.round(237 + (88 - 237) * t)
  const b = Math.round(247 + (12 - 247) * t)
  return `rgb(${r},${g},${b})`
}

function colorForVolume(vol, max) {
  const t = Math.min(1, vol / (max || 1))
  const r = Math.round(239 + (13 - 239) * t)
  const g = Math.round(251 + (148 - 251) * t)
  const b = Math.round(248 + (136 - 248) * t)
  return `rgb(${r},${g},${b})`
}

export default function Heatmap() {
  const { loading, error, data } = useData({
    heat: '/data/dash2/city_hour_dow_heatmap.json',
  })
  const [city, setCity] = useState(null)
  const [metric, setMetric] = useState('cancel_rate_pct') // or 'total_requests'

  const cities = useMemo(() => {
    if (!data.heat) return []
    return [...new Set(data.heat.rows.map((r) => r.city))].sort()
  }, [data])

  const activeCity = city || cities[0]

  const cityRows = useMemo(() => {
    if (!data.heat || !activeCity) return []
    return data.heat.rows.filter((r) => r.city === activeCity)
  }, [data, activeCity])

  const grid = useMemo(() => {
    const byKey = {}
    cityRows.forEach((r) => { byKey[`${r.day_of_week}-${r.hour}`] = r })
    return DOW.map((d) => ({
      day: d,
      hours: Array.from({ length: 24 }, (_, h) => byKey[`${d}-${h}`] || { total_requests: 0, cancel_rate_pct: 0, cancellations: 0 }),
    }))
  }, [cityRows])

  const maxRate = useMemo(() => Math.max(...cityRows.map((r) => r.cancel_rate_pct), 1), [cityRows])
  const maxVolume = useMemo(() => Math.max(...cityRows.map((r) => r.total_requests), 1), [cityRows])

  const worstSlots = useMemo(() => {
    return [...cityRows]
      .filter((r) => r.total_requests >= 5)
      .sort((a, b) => b.cancel_rate_pct - a.cancel_rate_pct)
      .slice(0, 5)
  }, [cityRows])

  const busiestSlots = useMemo(() => {
    return [...cityRows].sort((a, b) => b.total_requests - a.total_requests).slice(0, 5)
  }, [cityRows])

  const heatmapInsight = useMemo(() => {
    if (!worstSlots.length || !busiestSlots.length) return null
    const worst = worstSlots[0]
    const busiest = busiestSlots[0]
    const overlap = worst.day_of_week === busiest.day_of_week && worst.hour === busiest.hour
    if (overlap) {
      return `In ${activeCity}, the single worst cancellation slot (${worst.day_of_week.slice(0, 3)} ${worst.hour}:00, ${fmtPct(worst.cancel_rate_pct)}) is also the busiest one — demand and reliability problems are compounding at exactly the same moment, which is the highest-priority slot to fix.`
    }
    return `In ${activeCity}, the worst cancellation slot (${worst.day_of_week.slice(0, 3)} ${worst.hour}:00, ${fmtPct(worst.cancel_rate_pct)}) doesn't coincide with the busiest one (${busiest.day_of_week.slice(0, 3)} ${busiest.hour}:00) — the reliability problem here looks more like a specific availability gap than simple overload from volume.`
  }, [worstSlots, busiestSlots, activeCity])

  if (loading) return <div className="loading">Loading heatmap…</div>
  if (error) return <div className="loading">Error: {error}</div>

  const colorFn = metric === 'cancel_rate_pct' ? colorForRate : colorForVolume
  const maxVal = metric === 'cancel_rate_pct' ? maxRate : maxVolume

  return (
    <div className="page-enter">
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="section-title">City × day × hour demand heatmap</div>
        <div className="section-sub">
          {metric === 'cancel_rate_pct'
            ? 'Darker cells = higher cancellation rate for that city/day/hour combination.'
            : 'Darker cells = higher ride-request volume for that city/day/hour combination.'}
        </div>

        <div className="control-row">
          <label>City</label>
          <select value={activeCity} onChange={(e) => setCity(e.target.value)}>
            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <label style={{ marginLeft: 12 }}>Metric</label>
          <select value={metric} onChange={(e) => setMetric(e.target.value)}>
            <option value="cancel_rate_pct">Cancellation rate</option>
            <option value="total_requests">Request volume</option>
          </select>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ minWidth: 760 }}>
            <thead>
              <tr>
                <th></th>
                {Array.from({ length: 24 }, (_, h) => <th key={h} style={{ textAlign: 'center' }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {grid.map((row, rowIdx) => (
                <tr key={row.day}>
                  <td style={{ fontWeight: 700 }}>{row.day.slice(0, 3)}</td>
                  {row.hours.map((cell, h) => (
                    <td key={h} style={{ padding: 2, border: 'none' }}>
                      <div
                        className="heat-cell"
                        title={`${row.day} ${h}:00 — ${fmtPct(cell.cancel_rate_pct)} cancel rate, ${cell.total_requests} requests`}
                        style={{
                          background: colorFn(cell[metric], maxVal),
                          borderRadius: 4,
                          height: 22,
                          animationDelay: `${(rowIdx * 24 + h) * 4}ms`,
                        }}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {heatmapInsight && <Insight>{heatmapInsight}</Insight>}

      <div className="grid grid-2" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="section-title">Worst cancellation slots — {activeCity}</div>
          <div className="section-sub">Minimum 5 requests, to avoid noisy small-sample rates</div>
          <table>
            <thead><tr><th>Day</th><th>Hour</th><th>Requests</th><th>Cancel rate</th></tr></thead>
            <tbody>
              {worstSlots.map((s, i) => (
                <tr key={i}>
                  <td>{s.day_of_week.slice(0, 3)}</td>
                  <td>{s.hour}:00</td>
                  <td>{fmtNum(s.total_requests)}</td>
                  <td><span className="badge warn">{fmtPct(s.cancel_rate_pct)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="section-title">Busiest slots — {activeCity}</div>
          <div className="section-sub">Highest ride-request volume</div>
          <table>
            <thead><tr><th>Day</th><th>Hour</th><th>Requests</th><th>Cancel rate</th></tr></thead>
            <tbody>
              {busiestSlots.map((s, i) => (
                <tr key={i}>
                  <td>{s.day_of_week.slice(0, 3)}</td>
                  <td>{s.hour}:00</td>
                  <td>{fmtNum(s.total_requests)}</td>
                  <td>{fmtPct(s.cancel_rate_pct)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
