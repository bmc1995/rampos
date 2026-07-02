import { useState } from 'react'
import {
  formatDate,
  formatGallons,
  movementLabel,
  tankPercent,
  tankTone,
} from '../../fueling/format'
import { isTankLow, type FuelMovement, type FuelTank } from '../../fueling/types'

interface InventoryPanelProps {
  tanks: FuelTank[]
  movements: FuelMovement[]
}

function clockTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

/** Inventory tab: fuel-farm tank levels, low-level alerts, and the ledger. */
export function InventoryPanel({ tanks, movements }: InventoryPanelProps) {
  const [ackedTanks, setAckedTanks] = useState<Set<string>>(() => new Set())

  const lowTanks = tanks.filter((t) => isTankLow(t) && !ackedTanks.has(t.id))

  return (
    <div className="inventory-panel">
      {lowTanks.length > 0 && (
        <section className="alert-stack" aria-label="Low fuel alerts">
          {lowTanks.map((tank) => (
            <div key={tank.id} className="banner banner-urgent arrival-alert" role="alert">
              <span>
                ⛽ Low level — {tank.label} at {formatGallons(tank.currentGal)} (threshold{' '}
                {formatGallons(tank.lowThresholdGal)}). Notify ops desk / manager.
              </span>
              <button
                type="button"
                className="alert-dismiss"
                aria-label="Acknowledge alert"
                onClick={() =>
                  setAckedTanks((prev) => new Set(prev).add(tank.id))
                }
              >
                ×
              </button>
            </div>
          ))}
        </section>
      )}

      <section className="card">
        <h2>Fuel farm tanks</h2>
        <p className="muted">Real-time levels from fuel-farm automation.</p>
        <div className="tank-grid">
          {tanks.map((tank) => {
            const pct = tankPercent(tank)
            const tone = tankTone(tank)
            return (
              <div key={tank.id} className="tank">
                <div className="tank-head">
                  <span className="tank-label">{tank.label}</span>
                  {isTankLow(tank) && <span className="pill pill-urgent">Low</span>}
                </div>
                <div className="tank-bar" role="img" aria-label={`${pct}% full`}>
                  <div className={`tank-fill tank-fill-${tone}`} style={{ width: `${pct}%` }} />
                </div>
                <div className="tank-nums">
                  <span className="tank-current">{formatGallons(tank.currentGal)}</span>
                  <span className="muted">of {formatGallons(tank.capacityGal)} · {pct}%</span>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="card">
        <h2>Fuel movement log</h2>
        <p className="muted">For reconciliation with billing/accounting.</p>
        <table className="data-table">
          <thead>
            <tr>
              <th>When</th>
              <th>Type</th>
              <th>Fuel</th>
              <th className="num-col">Gallons</th>
              <th>Reference</th>
            </tr>
          </thead>
          <tbody>
            {movements.map((m) => (
              <tr key={m.id}>
                <td className="muted">{formatDate(m.at)} {clockTime(m.at)}</td>
                <td>{movementLabel(m.type)}</td>
                <td>{m.fuelType}</td>
                <td className={`num-col ${m.gal < 0 ? 'gal-out' : 'gal-in'}`}>
                  {m.gal > 0 ? '+' : ''}
                  {formatGallons(m.gal)}
                </td>
                <td className="muted">{m.reference}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
