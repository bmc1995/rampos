// Pure display/derivation helpers for the Ramp module. No React, no I/O.

import {
  clearanceMarginFt,
  type ParkedAircraft,
  type RampArea,
  type RampPosition,
  type TowStatus,
} from './types'

/** CSS class suffix used to color pills/borders. */
export type Tone = 'ok' | 'warn' | 'urgent' | 'muted'

/** Section headings for the ramp map, in display order. */
export const AREA_LABELS: Record<RampArea, string> = {
  north: 'North ramp',
  south: 'South ramp',
  heavy: 'Heavy ramp',
  hangar: 'Hangars',
}

/** Feet with at most one decimal, e.g. "104 ft" / "99.6 ft". */
export function formatFeet(ft: number): string {
  return `${Number.isInteger(ft) ? ft : ft.toFixed(1)} ft`
}

/** Short calendar date, e.g. "Jun 30". */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString([], { month: 'short', day: 'numeric' })
}

/** Wall-clock time, e.g. "14:05". */
export function formatClock(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

/** Row grouping key for the map: "F4" → "F", "H1-2" → "H1". */
export function standRow(positionId: string): string {
  const dash = positionId.indexOf('-')
  if (dash !== -1) return positionId.slice(0, dash)
  return positionId.replace(/\d+$/, '')
}

/** Default route documentation for a tow ending at `to`. */
export function defaultTowRoute(fromId: string, to: RampPosition): string {
  const via = to.hangarId ? 'hangar door' : `taxilane ${standRow(to.id)}`
  return `${fromId} → ${to.id} via ${via}`
}

/** Clearance tone: urgent on conflict, warn within 5 ft of the limit. */
export function clearanceTone(marginFt: number): Tone {
  if (marginFt < 0) return 'urgent'
  if (marginFt <= 5) return 'warn'
  return 'ok'
}

/** An aircraft whose wingspan exceeds its position's clearance envelope. */
export interface ClearanceConflict {
  aircraft: ParkedAircraft
  position: RampPosition
  /** Feet over the limit (positive). */
  overByFt: number
}

/** All active wing-clearance conflicts on the field. */
export function findClearanceConflicts(
  aircraft: ParkedAircraft[],
  positions: RampPosition[],
): ClearanceConflict[] {
  const byId = new Map(positions.map((p) => [p.id, p]))
  const conflicts: ClearanceConflict[] = []
  for (const a of aircraft) {
    const position = byId.get(a.positionId)
    if (!position) continue
    const margin = clearanceMarginFt(a.wingspanFt, position)
    if (margin < 0) conflicts.push({ aircraft: a, position, overByFt: -margin })
  }
  return conflicts
}

/** Human-friendly tow status label. */
export function towStatusLabel(status: TowStatus): string {
  const labels: Record<TowStatus, string> = {
    scheduled: 'Scheduled',
    in_progress: 'In progress',
    complete: 'Complete',
  }
  return labels[status]
}

/** Pill tone for a tow status. */
export function towStatusTone(status: TowStatus): Tone {
  switch (status) {
    case 'scheduled':
      return 'warn'
    case 'in_progress':
      return 'ok'
    case 'complete':
      return 'muted'
  }
}

/** Hangar utilization as a 0–100 percentage. */
export function occupancyPercent(occupied: number, capacity: number): number {
  if (capacity <= 0) return 0
  return Math.min(100, Math.round((occupied / capacity) * 100))
}
