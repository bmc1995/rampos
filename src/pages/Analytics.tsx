const TRAFFIC = [
  { label: 'Mon', value: 62 },
  { label: 'Tue', value: 78 },
  { label: 'Wed', value: 54 },
  { label: 'Thu', value: 91 },
  { label: 'Fri', value: 73 },
  { label: 'Sat', value: 40 },
  { label: 'Sun', value: 35 },
]

export function Analytics() {
  const max = Math.max(...TRAFFIC.map((d) => d.value))

  return (
    <div className="page">
      <header className="page-head">
        <h1>Analytics</h1>
        <p className="muted">
          Requires the <code>analytics:view</code> permission (manager, admin).
        </p>
      </header>

      <section className="card">
        <h2>Weekly traffic</h2>
        <div className="bar-chart" role="img" aria-label="Weekly traffic chart">
          {TRAFFIC.map((d) => (
            <div key={d.label} className="bar-col">
              <div
                className="bar"
                style={{ height: `${(d.value / max) * 100}%` }}
                title={`${d.value}`}
              />
              <span className="bar-label">{d.label}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
