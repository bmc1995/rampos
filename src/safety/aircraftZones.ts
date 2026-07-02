// Aircraft-diagram zones for Module 5 damage documentation.
//
// A simplified top-down business-jet silhouette split into clickable regions.
// Geometry is authored in a 200×280 viewBox (nose up). Kept as data — not
// baked into the component — so the diagram can gain models/zones without a
// component rewrite. `AircraftDiagram` renders each zone's `shapes`.

import type { AircraftZoneId } from './types'

/** An SVG primitive positioned in the 200×280 diagram viewBox. */
export type ZoneShape =
  | { tag: 'polygon'; points: string }
  | { tag: 'rect'; x: number; y: number; width: number; height: number; rx: number }
  | { tag: 'circle'; cx: number; cy: number; r: number }

export interface DiagramZone {
  id: AircraftZoneId
  label: string
  shapes: ZoneShape[]
}

/**
 * Zones in render order — larger/underlying shapes first so smaller overlays
 * (engines, gear) sit on top and stay clickable.
 */
export const AIRCRAFT_ZONES: DiagramZone[] = [
  {
    id: 'fuselage',
    label: 'Fuselage',
    shapes: [{ tag: 'rect', x: 84, y: 48, width: 32, height: 170, rx: 16 }],
  },
  {
    id: 'left_wing',
    label: 'Left wing',
    shapes: [{ tag: 'polygon', points: '84,96 14,168 36,176 84,132' }],
  },
  {
    id: 'right_wing',
    label: 'Right wing',
    shapes: [{ tag: 'polygon', points: '116,96 186,168 164,176 116,132' }],
  },
  {
    id: 'empennage',
    label: 'Empennage / tail',
    shapes: [{ tag: 'polygon', points: '100,208 56,250 72,256 100,230 128,256 144,250' }],
  },
  {
    id: 'nose',
    label: 'Nose',
    shapes: [{ tag: 'polygon', points: '100,10 116,52 84,52' }],
  },
  {
    id: 'left_engine',
    label: 'Left engine',
    shapes: [{ tag: 'rect', x: 66, y: 150, width: 14, height: 34, rx: 6 }],
  },
  {
    id: 'right_engine',
    label: 'Right engine',
    shapes: [{ tag: 'rect', x: 120, y: 150, width: 14, height: 34, rx: 6 }],
  },
  {
    id: 'landing_gear',
    label: 'Landing gear',
    shapes: [
      { tag: 'circle', cx: 100, cy: 72, r: 6 },
      { tag: 'circle', cx: 88, cy: 150, r: 6 },
      { tag: 'circle', cx: 112, cy: 150, r: 6 },
    ],
  },
]

const ZONE_LABELS: Record<AircraftZoneId, string> = Object.fromEntries(
  AIRCRAFT_ZONES.map((z) => [z.id, z.label]),
) as Record<AircraftZoneId, string>

/** Human-friendly label for a zone id. */
export function zoneLabel(id: AircraftZoneId): string {
  return ZONE_LABELS[id]
}

/** Comma-joined zone labels, e.g. "Right wing, Empennage / tail". */
export function zoneLabels(ids: AircraftZoneId[]): string {
  return ids.map(zoneLabel).join(', ')
}
