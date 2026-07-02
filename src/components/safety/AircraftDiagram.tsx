import { AIRCRAFT_ZONES, type ZoneShape } from '../../safety/aircraftZones'
import type { Tone } from '../../safety/format'
import type { AircraftZoneId } from '../../safety/types'

interface AircraftDiagramProps {
  /** Zones currently marked (selected in a form, or damaged in a record). */
  selected: AircraftZoneId[]
  /** Provide to make the diagram interactive — omit for a read-only view. */
  onToggleZone?: (zone: AircraftZoneId) => void
  /** Color for marked zones; defaults to the accent selection color. */
  tone?: Tone
}

function Shape({ shape }: { shape: ZoneShape }) {
  switch (shape.tag) {
    case 'polygon':
      return <polygon points={shape.points} />
    case 'rect':
      return (
        <rect
          x={shape.x}
          y={shape.y}
          width={shape.width}
          height={shape.height}
          rx={shape.rx}
        />
      )
    case 'circle':
      return <circle cx={shape.cx} cy={shape.cy} r={shape.r} />
  }
}

/**
 * Top-down aircraft silhouette split into clickable zones. Interactive when
 * `onToggleZone` is given (the damage form); read-only otherwise (log
 * entries, where it shows which zones carry damage).
 */
export function AircraftDiagram({
  selected,
  onToggleZone,
  tone,
}: AircraftDiagramProps) {
  const interactive = onToggleZone !== undefined
  const marked = new Set(selected)

  return (
    <svg
      className={`aircraft-diagram${interactive ? ' is-interactive' : ''}`}
      viewBox="0 0 200 280"
      role={interactive ? 'group' : 'img'}
      aria-label={interactive ? 'Aircraft damage zones' : 'Damaged zones'}
    >
      {AIRCRAFT_ZONES.map((zone) => {
        const isMarked = marked.has(zone.id)
        const cls = [
          'zone',
          isMarked ? 'is-selected' : '',
          isMarked && tone ? `zone--${tone}` : '',
        ]
          .filter(Boolean)
          .join(' ')
        return (
          <g
            key={zone.id}
            className={cls}
            role={interactive ? 'button' : undefined}
            aria-pressed={interactive ? isMarked : undefined}
            aria-label={interactive ? zone.label : undefined}
            tabIndex={interactive ? 0 : undefined}
            onClick={interactive ? () => onToggleZone(zone.id) : undefined}
            onKeyDown={
              interactive
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onToggleZone(zone.id)
                    }
                  }
                : undefined
            }
          >
            <title>{zone.label}</title>
            {zone.shapes.map((shape, i) => (
              <Shape key={i} shape={shape} />
            ))}
          </g>
        )
      })}
    </svg>
  )
}
