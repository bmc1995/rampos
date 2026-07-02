import { useMemo, useState } from 'react'
import {
  AREA_LABELS,
  clearanceTone,
  formatFeet,
  standRow,
} from '../../ramp/format'
import {
  clearanceMarginFt,
  type GpuUnit,
  type ParkedAircraft,
  type RampArea,
  type RampPosition,
} from '../../ramp/types'

interface RampMapProps {
  positions: RampPosition[]
  aircraft: ParkedAircraft[]
  gpuUnits: GpuUnit[]
  /** Whether the user holds ramp:manage (may reposition aircraft). */
  canManage: boolean
  /** Schedule a tow of an aircraft to a chosen free stand (manage only). */
  onRequestTow: (aircraftId: string, toPositionId: string) => void
}

/** Map sections in display order; corridors are drawn between ramp areas. */
const AREA_ORDER: RampArea[] = ['north', 'south', 'heavy', 'hangar']

/**
 * Bird's-eye view of the field: parking positions grouped by area and row,
 * with aircraft placement, staged GPUs, and wing-clearance state. With
 * ramp:manage, selecting an occupied stand then a free one schedules a tow.
 */
export function RampMap({
  positions,
  aircraft,
  gpuUnits,
  canManage,
  onRequestTow,
}: RampMapProps) {
  const occupants = useMemo(
    () => new Map(aircraft.map((a) => [a.positionId, a])),
    [aircraft],
  )
  const gpuAt = useMemo(
    () => new Map(gpuUnits.map((g) => [g.positionId, g])),
    [gpuUnits],
  )

  // Area → ordered rows of stands (row = leading letters of the stand id).
  const areas = useMemo(() => {
    const grouped = new Map<RampArea, Map<string, RampPosition[]>>()
    for (const position of positions) {
      const rows = grouped.get(position.area) ?? new Map<string, RampPosition[]>()
      const row = rows.get(standRow(position.id)) ?? []
      row.push(position)
      rows.set(standRow(position.id), row)
      grouped.set(position.area, rows)
    }
    return grouped
  }, [positions])

  const [towSourceId, setTowSourceId] = useState<string | null>(null)
  const towSource = towSourceId
    ? (aircraft.find((a) => a.id === towSourceId) ?? null)
    : null

  function handleStandClick(position: RampPosition, occupant?: ParkedAircraft) {
    if (!canManage) return
    if (occupant) {
      setTowSourceId(occupant.id === towSourceId ? null : occupant.id)
      return
    }
    if (towSource && clearanceMarginFt(towSource.wingspanFt, position) >= 0) {
      onRequestTow(towSource.id, position.id)
      setTowSourceId(null)
    }
  }

  function renderStand(position: RampPosition) {
    const occupant = occupants.get(position.id)
    const gpu = gpuAt.get(position.id)
    const fits =
      towSource !== null &&
      clearanceMarginFt(towSource.wingspanFt, position) >= 0

    let stateClass: string
    let title: string
    if (occupant) {
      const margin = clearanceMarginFt(occupant.wingspanFt, position)
      stateClass =
        occupant.id === towSourceId
          ? 'stand--selected'
          : `stand--${clearanceTone(margin)}`
      title =
        margin < 0
          ? `${occupant.tailNumber} — wingspan exceeds this stand by ${formatFeet(-margin)}`
          : `${occupant.tailNumber} · ${formatFeet(margin)} wingtip margin`
    } else if (towSource) {
      stateClass = fits ? 'stand--free stand--target' : 'stand--free stand--blocked'
      title = fits
        ? `Tow ${towSource.tailNumber} to ${position.id}`
        : `Too small for ${towSource.tailNumber} (limit ${formatFeet(position.maxWingspanFt)})`
    } else {
      stateClass = 'stand--free'
      title = `Open · wingspan limit ${formatFeet(position.maxWingspanFt)}`
    }

    const interactive =
      canManage && (occupant !== undefined || (towSource !== null && fits))

    return (
      <button
        key={position.id}
        type="button"
        className={`stand ${stateClass}`}
        disabled={!interactive}
        title={title}
        onClick={() => handleStandClick(position, occupant)}
      >
        <span className="stand-id">
          {position.id}
          {gpu && (
            <span className="gpu-badge" title={`${gpu.label} staged here`}>
              ⚡ {gpu.label}
            </span>
          )}
        </span>
        {occupant ? (
          <>
            <span className="stand-tail">{occupant.tailNumber}</span>
            <span className="stand-type">{occupant.aircraftType}</span>
            <span className="stand-foot">
              {formatFeet(occupant.wingspanFt)}
              {occupant.overnight && <span className="pill pill-muted">RON</span>}
              {clearanceMarginFt(occupant.wingspanFt, position) < 0 && (
                <span className="pill pill-urgent">Wing</span>
              )}
            </span>
          </>
        ) : (
          <span className="stand-free-label">
            {towSource
              ? fits
                ? 'Tow here'
                : 'Too small'
              : `Open · ≤ ${formatFeet(position.maxWingspanFt)}`}
          </span>
        )}
      </button>
    )
  }

  return (
    <div className="ramp-map">
      {towSource ? (
        <div className="banner banner-warn arrival-alert" role="status">
          <span>
            Towing {towSource.tailNumber} from {towSource.positionId} — choose a
            free stand rated ≥ {formatFeet(towSource.wingspanFt)}.
          </span>
          <button
            type="button"
            className="alert-dismiss"
            aria-label="Cancel tow selection"
            onClick={() => setTowSourceId(null)}
          >
            ×
          </button>
        </div>
      ) : (
        canManage && (
          <p className="muted">Select an occupied stand to schedule a tow.</p>
        )
      )}

      {AREA_ORDER.map((area) => {
        const rows = areas.get(area)
        if (!rows) return null
        return (
          <section key={area} className="ramp-zone" aria-label={AREA_LABELS[area]}>
            <span className="zone-label">{AREA_LABELS[area]}</span>
            {[...rows.values()].map((row) => (
              <div key={standRow(row[0].id)} className="stand-row">
                {row.map(renderStand)}
              </div>
            ))}
            {/* Vehicle corridors separate the ramp areas. */}
            {area === 'north' && (
              <div className="ramp-corridor">Fuel truck corridor — keep clear</div>
            )}
            {area === 'south' && (
              <div className="ramp-corridor">Taxilane E — tug traffic</div>
            )}
          </section>
        )
      })}

      <div className="map-legend" aria-hidden="true">
        <span className="legend-item">
          <span className="legend-swatch legend-swatch--ok" /> Occupied
        </span>
        <span className="legend-item">
          <span className="legend-swatch legend-swatch--warn" /> Tight clearance
        </span>
        <span className="legend-item">
          <span className="legend-swatch legend-swatch--urgent" /> Wing conflict
        </span>
        <span className="legend-item">
          <span className="legend-swatch legend-swatch--free" /> Open
        </span>
        <span className="legend-item">⚡ GPU staged</span>
        <span className="legend-item">
          <span className="pill pill-muted">RON</span> Remain overnight
        </span>
      </div>
    </div>
  )
}
