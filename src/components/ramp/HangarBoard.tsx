import { formatFeet, occupancyPercent } from '../../ramp/format'
import type { Hangar, ParkedAircraft, RampPosition } from '../../ramp/types'

interface HangarBoardProps {
  hangars: Hangar[]
  positions: RampPosition[]
  aircraft: ParkedAircraft[]
}

/** Hangar position board: occupancy, stacking plan, capacity utilization. */
export function HangarBoard({ hangars, positions, aircraft }: HangarBoardProps) {
  const occupants = new Map(aircraft.map((a) => [a.positionId, a]))

  return (
    <div className="hangar-grid">
      {hangars.map((hangar) => {
        // Slot order in the survey data is the stacking order (first = deepest).
        const slots = positions.filter((p) => p.hangarId === hangar.id)
        const occupied = slots.filter((s) => occupants.has(s.id)).length
        const pct = occupancyPercent(occupied, slots.length)
        return (
          <section key={hangar.id} className="card hangar-card">
            <div className="tank-head">
              <span className="tank-label">{hangar.label}</span>
              {pct >= 100 && <span className="pill pill-warn">Full</span>}
            </div>
            {hangar.note && <p className="muted">{hangar.note}</p>}
            <div className="tank-bar" role="img" aria-label={`${pct}% occupied`}>
              <div
                className={`tank-fill tank-fill-${pct >= 100 ? 'warn' : 'ok'}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="tank-nums">
              <span className="tank-current">
                {occupied} of {slots.length} slots
              </span>
              <span className="muted">{pct}% utilization</span>
            </div>
            <ul className="hangar-slots">
              {slots.map((slot) => {
                const occupant = occupants.get(slot.id)
                return (
                  <li key={slot.id} className="hangar-slot">
                    <span className="hangar-slot-id">{slot.id}</span>
                    {occupant ? (
                      <>
                        <span className="slot-tail">{occupant.tailNumber}</span>
                        <span className="muted">
                          {occupant.aircraftType} ·{' '}
                          {formatFeet(occupant.wingspanFt)}
                        </span>
                        {occupant.overnight && (
                          <span className="pill pill-muted">RON</span>
                        )}
                      </>
                    ) : (
                      <span className="slot-open">
                        Open · ≤ {formatFeet(slot.maxWingspanFt)}
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
