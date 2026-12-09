import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useData } from '../lib/useData'
import { COLORS, fmtPct, fmtNum, fmtCurrency } from '../lib/colors'
import AnimatedNumber from '../components/AnimatedNumber'
import Insight from '../components/Insight'

export default function Riders() {
  const { loading, error, data } = useData({
    segments: '/data/dash2/rider_segments.json',
    byCity: '/data/dash2/rider_segments_by_city.json',
  })

  const byCityChart = useMemo(() => {
    if (!data.byCity) return []
    const cities = [...new Set(data.byCity.rows.map((r) => r.city))]
    return cities.map((city) => {
      const rows = data.byCity.rows.filter((r) => r.city === city)
      const entry = { city }
      rows.forEach((r) => { entry[r.segment] = r.total_rides })
      return entry
    })
  }, [data])

  const cityTable = useMemo(() => {
    if (!data.byCity) return []
    const cities = [...new Set(data.byCity.rows.map((r) => r.city))]
    return cities.map((city) => {
      const rows = data.byCity.rows.filter((r) => r.city === city)
      const newRow = rows.find((r) => r.segment === 'New') ?? { total_rides: 0, cancel_rate_pct: 0 }
      const repeatRow = rows.find((r) => r.segment === 'Repeat') ?? { total_rides: 0, cancel_rate_pct: 0 }
      const total = newRow.total_rides + repeatRow.total_rides
      return {
        city,
        repeatSharePct: total ? (repeatRow.total_rides / total) * 100 : 0,
        newCancelRate: newRow.cancel_rate_pct,
        repeatCancelRate: repeatRow.cancel_rate_pct,
        total,
      }
    }).sort((a, b) => b.repeatSharePct - a.repeatSharePct)
  }, [data])

  const cityInsight = useMemo(() => {
    if (!cityTable.length) return null
    const best = cityTable[0]
    const worst = cityTable[cityTable.length - 1]
    return `${best.city} retains riders best, with ${best.repeatSharePct.toFixed(0)}% of rides coming from repeat customers, while ${worst.city} relies most on new riders (${worst.repeatSharePct.toFixed(0)}% repeat share) — a market where first-ride experience and onboarding incentives likely matter more than loyalty perks.`
  }, [cityTable])

  if (loading) return <div className="loading">Loading rider segments…</div>
  if (error) return <div className="loading">Error: {error}</div>

  const [newSeg, repeatSeg] = data.segments.rows

  return (
    <div className="page-enter">
      <div className="grid grid-2" style={{ marginBottom: 24 }}>
        {data.segments.rows.map((seg) => (
          <div className="card" key={seg.segment}>
            <div className="section-title">{seg.segment} riders</div>
            <div className="grid grid-2" style={{ marginTop: 8 }}>
              <div className="kpi">
                <div className="label">Share of rides</div>
                <div className="value"><AnimatedNumber value={seg.pct_of_rides} format={fmtPct} /></div>
              </div>
              <div className="kpi">
                <div className="label">Cancel rate</div>
                <div className="value"><AnimatedNumber value={seg.cancel_rate_pct} format={fmtPct} /></div>
              </div>
              <div className="kpi">
                <div className="label">Avg fare</div>
                <div className="value"><AnimatedNumber value={seg.avg_fare} format={fmtCurrency} /></div>
              </div>
              <div className="kpi">
                <div className="label">Unique customers</div>
                <div className="value"><AnimatedNumber value={seg.unique_customers} format={(n) => fmtNum(Math.round(n))} /></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="section-title">
          {repeatSeg.pct_of_rides.toFixed(1)}% of rides come from repeat riders — retention, not acquisition, drives most of this volume.
        </div>
        <div className="section-sub">
          New riders cancel {Math.abs(newSeg.cancel_rate_pct - repeatSeg.cancel_rate_pct).toFixed(1)} percentage points
          {newSeg.cancel_rate_pct > repeatSeg.cancel_rate_pct ? ' more' : ' less'} often than repeat riders —
          a first-ride experience worth investigating.
        </div>
      </div>

      <div className="card">
        <div className="section-title">Rides by segment, per city</div>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={byCityChart}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--ro-border)" />
            <XAxis dataKey="city" fontSize={12} />
            <YAxis fontSize={12} />
            <Tooltip />
            <Legend />
            <Bar dataKey="New" stackId="a" fill={COLORS.warn} radius={[0, 0, 0, 0]} />
            <Bar dataKey="Repeat" stackId="a" fill={COLORS.primary} radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="section-title">Retention & cancellation by city</div>
        <div className="section-sub">Repeat-rider share and cancel rates split by segment, ranked by retention</div>
        <table>
          <thead>
            <tr><th>City</th><th>Repeat-rider share</th><th>New-rider cancel rate</th><th>Repeat-rider cancel rate</th></tr>
          </thead>
          <tbody>
            {cityTable.map((c) => (
              <tr key={c.city}>
                <td>{c.city}</td>
                <td>
                  <span className="badge positive">{c.repeatSharePct.toFixed(1)}%</span>
                </td>
                <td>{fmtPct(c.newCancelRate)}</td>
                <td>{fmtPct(c.repeatCancelRate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {cityInsight && <Insight>{cityInsight}</Insight>}
      </div>
    </div>
  )
}
