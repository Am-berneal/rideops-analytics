import { useState } from 'react'

const TAB_GUIDE = [
  { id: 'overview', emoji: '📊', title: 'Overview', desc: 'KPI summary, automatic anomaly alerts, revenue and cancellation charts, vehicle mix, demand by day.' },
  { id: 'simulator', emoji: '🎛️', title: 'Simulator', desc: 'Adjust fare and demand sliders to see a projected revenue impact, city by city.' },
  { id: 'equity', emoji: '⚖️', title: 'Equity', desc: 'Driver-revenue fairness via a Lorenz curve, Gini coefficient, and a full revenue-vs-rides scatter.' },
  { id: 'heatmap', emoji: '🗺️', title: 'Heatmap', desc: 'City × day × hour view of cancellation rate or request volume, with worst/busiest slot callouts.' },
  { id: 'forecast', emoji: '📈', title: 'Forecast', desc: '7-day demand forecast with an ~80% prediction band, plus a day-by-day table.' },
  { id: 'driver', emoji: '🚗', title: 'Driver', desc: 'Per-driver deep dive — revenue rank, daily/hourly activity, and comparison to the fleet average.' },
  { id: 'riders', emoji: '🧑‍🤝‍🧑', title: 'Riders', desc: 'New-vs-repeat rider behavior and retention, broken down by city.' },
  { id: 'methodology', emoji: '📋', title: 'Methodology', desc: 'Data sources, methods, and limitations — what\'s real analysis vs. illustrative modeling.' },
]

const PERSONAS = [
  { id: 'recruiter', title: 'Recruiter / hiring manager', desc: 'Skip to the headline numbers and the skills this demonstrates.', goto: 'overview' },
  { id: 'analyst', title: 'Fellow analyst / engineer', desc: 'See the pipeline, the SQL, and how the charts are built.', goto: 'methodology' },
  { id: 'explorer', title: 'Just exploring', desc: 'Browse freely — nothing here is real user data.', goto: 'overview' },
]

export default function GetStarted({ onNavigate }) {
  const [name, setName] = useState('')
  const [persona, setPersona] = useState('explorer')

  const greeting = name.trim() ? `Let's go, ${name.trim().split(' ')[0]}.` : 'Ready when you are.'
  const chosen = PERSONAS.find((p) => p.id === persona) ?? PERSONAS[2]

  return (
    <div className="page-enter">
      <div className="hero-split">
        <div className="hero-left">
          <div className="hero-chips">
            <div className="hero-chip" style={{ top: '8%', left: '6%' }}>
              <strong>₹1.57L</strong> revenue — Mumbai
            </div>
            <div className="hero-chip" style={{ top: '38%', left: '28%' }}>
              Cancel spike <strong>35%</strong> at 00:00
            </div>
            <div className="hero-chip" style={{ top: '66%', left: '4%' }}>
              Driver equity — <strong>Gini 0.16</strong>
            </div>
          </div>
          <div className="hero-left-content">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
              <img src="/logo.png" alt="" width={36} height={36} style={{ borderRadius: 9 }} />
              <strong style={{ fontSize: 15, letterSpacing: '0.02em' }}>RideOps Analytics</strong>
            </div>
            <h1 className="hero-headline">See the city.<br />Spot what's broken.</h1>
            <p className="hero-sub">
              A full ride-hailing analytics pipeline — synthetic data, SQL, and an 8-tab
              interactive dashboard — built to show the work a data analyst actually does,
              end to end.
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge neutral" style={{ background: 'rgba(255,255,255,0.14)', color: '#fff' }}>Synthetic data</span>
              <span className="badge neutral" style={{ background: 'rgba(255,255,255,0.14)', color: '#fff' }}>8 tabs</span>
              <span className="badge neutral" style={{ background: 'rgba(255,255,255,0.14)', color: '#fff' }}>React + Vite + Recharts</span>
            </div>
          </div>
        </div>

        <div className="hero-right">
          <div className="hero-right-inner">
            <div className="section-title" style={{ fontSize: 20 }}>Get started</div>
            <div className="section-sub">{greeting}</div>

            <label className="hero-field-label">Your name (optional)</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Amber"
              className="hero-text-input"
            />

            <label className="hero-field-label" style={{ marginTop: 18 }}>I'm here as</label>
            <div className="persona-list">
              {PERSONAS.map((p) => (
                <label key={p.id} className={`persona-option${persona === p.id ? ' selected' : ''}`}>
                  <input
                    type="radio"
                    name="persona"
                    value={p.id}
                    checked={persona === p.id}
                    onChange={() => setPersona(p.id)}
                  />
                  <span>
                    <div style={{ fontWeight: 700 }}>{p.title}</div>
                    <div className="section-sub" style={{ margin: 0 }}>{p.desc}</div>
                  </span>
                </label>
              ))}
            </div>

            <button className="hero-continue" onClick={() => onNavigate?.(chosen.goto)}>
              Continue to the dashboard →
            </button>
            <div className="section-sub" style={{ marginTop: 10, marginBottom: 0 }}>
              RideOps Analytics is a portfolio prototype. Every number here is synthetic.
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ margin: '24px 0' }}>
        <div className="section-title">Technical approach & real-world impact</div>
        <div className="section-sub">
          This isn't just charts on top of a CSV — each tab is backed by a specific analytical
          technique chosen to answer a real operational question, and designed so the method and
          its limitations are visible, not hidden.
        </div>
        <div className="grid grid-2">
          <div className="card" style={{ background: 'var(--ro-surface-alt)' }}>
            <div className="section-title" style={{ fontSize: 15 }}>⚙️ Technical depth</div>
            <ul className="section-sub" style={{ margin: 0, paddingLeft: 18 }}>
              <li><strong>Anomaly detection:</strong> per-city baseline cancellation rates computed independently, so a city's own normal is the yardstick — flags a time bucket only when it deviates &gt;1.3× from <em>that city's</em> baseline, not a blanket global threshold that would miss local context.</li>
              <li><strong>Equity analysis:</strong> Gini coefficient + Lorenz curve computed directly from ride-level data (not estimated), giving a rigorous, standard economic measure of income concentration across the driver base.</li>
              <li><strong>Forecasting:</strong> transparently a linear-trend model with a residual-based ~80% confidence band — deliberately not oversold as a neural net or ARIMA model it isn't, so anyone reading it knows exactly how much to trust it.</li>
              <li><strong>Reproducible pipeline:</strong> every dataset traces back to a seeded, re-runnable script (generate → clean → SQL → derive) rather than a one-off notebook, and ships in a container for one-command reproducibility on any machine.</li>
            </ul>
          </div>
          <div className="card" style={{ background: 'var(--ro-surface-alt)' }}>
            <div className="section-title" style={{ fontSize: 15 }}>🌍 Why it would matter for real</div>
            <ul className="section-sub" style={{ margin: 0, paddingLeft: 18 }}>
              <li><strong>Driver livelihoods:</strong> the equity view is designed to surface income concentration early — in a real platform, a Gini this high would prompt a look at dispatch fairness, not just celebrate top earners.</li>
              <li><strong>Rider access & safety:</strong> the late-night/peak-hour cancellation spike this flags is exactly the gap that strands riders when they're most vulnerable (late shifts, no alternative transport) — catching it is an operational safety issue, not just a KPI.</li>
              <li><strong>Resource allocation:</strong> the heatmap and forecast together are built to answer "where should the next driver incentive go" with evidence, instead of a gut call — the kind of decision that affects whether a city gets reliable rides at all.</li>
              <li><strong>Transparency as a feature:</strong> every illustrative or simplified method here says so, out loud, in the Methodology tab — because a dashboard that overstates its own certainty leads to worse decisions, not better ones.</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="section-title">What's inside</div>
        <div className="section-sub">
          Jump straight to any tab — or use the tab bar above at any time.
        </div>
        <div className="grid grid-2">
          {TAB_GUIDE.map((t) => (
            <button
              key={t.id}
              onClick={() => onNavigate?.(t.id)}
              className="card"
              style={{
                textAlign: 'left',
                cursor: 'pointer',
                border: '1px solid var(--ro-border)',
                background: 'var(--ro-surface-alt)',
                display: 'flex',
                gap: 12,
                alignItems: 'flex-start',
              }}
            >
              <span style={{ fontSize: 22 }}>{t.emoji}</span>
              <span>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>{t.title}</div>
                <div className="section-sub" style={{ margin: 0 }}>{t.desc}</div>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="section-title">How this data was made</div>
          <div className="section-sub">
            All data is synthetic — generated, cleaned, and analyzed through a reproducible
            Python pipeline (generate → clean → SQLite → derived datasets). See the{' '}
            <strong>Methodology</strong> tab for full details, or the project README for the
            scripts themselves.
          </div>
        </div>
        <div className="card">
          <div className="section-title">Run it elsewhere</div>
          <div className="section-sub">
            This is the standalone React build — it also runs via <code>docker compose up --build webapp</code>{' '}
            on <code>localhost:8080</code>, and the data pipeline can be regenerated with{' '}
            <code>docker compose run --rm pipeline</code>. A separate claude.ai-hosted version of
            this dashboard exists too (linked from the project README).
          </div>
        </div>
      </div>
    </div>
  )
}
