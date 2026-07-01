// Pure display/derivation helpers for the arrival board. No React, no I/O —
// kept separate so they stay easy to reason about and reuse.

import type { FlightCategory, FlightStatus } from './types'

/** Milliseconds from `now` (epoch ms) until an ISO target. Negative = past. */
export function msUntil(targetIso: string, now: number): number {
  return new Date(targetIso).getTime() - now
}

/** Whole minutes from `now` until an ISO target (rounded down, may be negative). */
export function minutesUntil(targetIso: string, now: number): number {
  return Math.floor(msUntil(targetIso, now) / 60_000)
}

/**
 * Countdown label for a target time, e.g. "12m 04s", "1h 20m", or "+3m 10s"
 * once the target is in the past (the leading "+" marks overdue).
 */
export function formatCountdown(targetIso: string, now: number): string {
  const ms = msUntil(targetIso, now)
  const overdue = ms < 0
  const totalSec = Math.floor(Math.abs(ms) / 1000)
  const h = Math.floor(totalSec / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  const s = totalSec % 60
  const sign = overdue ? '+' : ''
  if (h > 0) return `${sign}${h}h ${m.toString().padStart(2, '0')}m`
  return `${sign}${m}m ${s.toString().padStart(2, '0')}s`
}

/** Local wall-clock time for an ISO timestamp, e.g. "14:07". */
export function formatClock(iso: string): string {
  return new Date(iso).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** Human-friendly status label for a flight. */
export function statusLabel(status: FlightStatus): string {
  const labels: Record<FlightStatus, string> = {
    scheduled: 'Scheduled',
    enroute: 'En route',
    approaching: 'Approaching',
    landed: 'Landed',
    on_blocks: 'On blocks',
    boarding: 'Boarding',
    off_blocks: 'Off blocks',
  }
  return labels[status]
}

/** CSS class suffix (`ok` / `warn` / `urgent` / `muted`) used to color a status. */
export function statusTone(
  status: FlightStatus,
): 'ok' | 'warn' | 'urgent' | 'muted' {
  switch (status) {
    case 'approaching':
    case 'boarding':
      return 'warn'
    case 'landed':
    case 'on_blocks':
      return 'ok'
    case 'off_blocks':
      return 'muted'
    default:
      return 'muted'
  }
}

/** 16-point compass abbreviation for a wind direction in degrees. */
export function compassPoint(deg: number): string {
  const points = [
    'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
    'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW',
  ]
  return points[Math.round(deg / 22.5) % 16]
}

/** CSS class suffix for a weather flight category. */
export function categoryTone(
  category: FlightCategory,
): 'ok' | 'warn' | 'urgent' {
  switch (category) {
    case 'VFR':
      return 'ok'
    case 'MVFR':
      return 'warn'
    default:
      return 'urgent'
  }
}
