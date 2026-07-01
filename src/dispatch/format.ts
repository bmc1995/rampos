// Pure display/derivation helpers for the dispatch board. No React, no I/O.
//
// Generic time formatting (clock, countdown) is shared with Module 1 and lives
// in `../arrivals/format`; this file holds only dispatch-specific labels/tones.

import type {
  RampZone,
  ServiceType,
  TaskPriority,
  TaskStatus,
} from './types'

/** CSS class suffix used to color pills/borders. */
export type Tone = 'ok' | 'warn' | 'urgent' | 'muted'

/** Whole minutes elapsed since an ISO timestamp (rounded down, >= 0-ish). */
export function minutesSince(sinceIso: string, now: number): number {
  return Math.floor((now - new Date(sinceIso).getTime()) / 60_000)
}

/** Elapsed label since an ISO time, e.g. "6m 12s" or "1h 04m". */
export function formatElapsed(sinceIso: string, now: number): string {
  const totalSec = Math.max(0, Math.floor((now - new Date(sinceIso).getTime()) / 1000))
  const h = Math.floor(totalSec / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  const s = totalSec % 60
  if (h > 0) return `${h}h ${m.toString().padStart(2, '0')}m`
  return `${m}m ${s.toString().padStart(2, '0')}s`
}

/** Short label for a requested service. */
export function serviceLabel(type: ServiceType): string {
  const labels: Record<ServiceType, string> = {
    fuel: 'Fuel',
    oil: 'Oil',
    lavatory: 'Lav',
    water: 'Water',
    gpu: 'GPU',
    deice: 'De-ice',
    baggage: 'Baggage',
  }
  return labels[type]
}

/** Human-friendly task status label. */
export function statusLabel(status: TaskStatus): string {
  const labels: Record<TaskStatus, string> = {
    queued: 'Queued',
    accepted: 'Accepted',
    in_progress: 'In progress',
    complete: 'Complete',
  }
  return labels[status]
}

/** Pill tone for a task status. */
export function statusTone(status: TaskStatus): Tone {
  switch (status) {
    case 'queued':
      return 'warn'
    case 'accepted':
      return 'warn'
    case 'in_progress':
      return 'ok'
    case 'complete':
      return 'muted'
  }
}

/** Human-friendly priority label. */
export function priorityLabel(priority: TaskPriority): string {
  const labels: Record<TaskPriority, string> = {
    critical: 'Critical',
    high: 'High',
    normal: 'Normal',
    low: 'Low',
  }
  return labels[priority]
}

/** Pill tone for a priority level. */
export function priorityTone(priority: TaskPriority): Tone {
  switch (priority) {
    case 'critical':
      return 'urgent'
    case 'high':
      return 'warn'
    case 'normal':
      return 'ok'
    case 'low':
      return 'muted'
  }
}

/** Human-friendly ramp zone label. */
export function zoneLabel(zone: RampZone): string {
  const labels: Record<RampZone, string> = {
    north: 'North ramp',
    south: 'South ramp',
    hangar: 'Hangar',
  }
  return labels[zone]
}
