// Pure display/derivation helpers for the Fueling module. No React, no I/O.

import {
  isTankLow,
  type FilterElement,
  type FuelTank,
  type FuelingJobStatus,
  type MovementType,
  type QcTestStatus,
} from './types'

/** CSS class suffix used to color pills/borders. */
export type Tone = 'ok' | 'warn' | 'urgent' | 'muted'

/** Gallons with a thousands separator, e.g. "1,200 gal". */
export function formatGallons(gal: number): string {
  return `${Math.round(gal).toLocaleString()} gal`
}

/** Short calendar date, e.g. "Jun 30". */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString([], { month: 'short', day: 'numeric' })
}

/** Fill level of a tank as a 0–100 percentage. */
export function tankPercent(tank: FuelTank): number {
  if (tank.capacityGal <= 0) return 0
  return Math.min(100, Math.round((tank.currentGal / tank.capacityGal) * 100))
}

/** Tank tone: urgent below the low threshold, warn when getting close. */
export function tankTone(tank: FuelTank): Tone {
  if (isTankLow(tank)) return 'urgent'
  if (tank.currentGal <= tank.lowThresholdGal * 1.5) return 'warn'
  return 'ok'
}

/** Whole days until a filter element is due for replacement (may be negative). */
export function filterDaysRemaining(element: FilterElement, now: number): number {
  const dueMs =
    new Date(element.installedAt).getTime() +
    element.replaceIntervalDays * 86_400_000
  return Math.floor((dueMs - now) / 86_400_000)
}

/** Filter tone: urgent when overdue, warn within 30 days, else ok. */
export function filterTone(daysRemaining: number): Tone {
  if (daysRemaining < 0) return 'urgent'
  if (daysRemaining <= 30) return 'warn'
  return 'ok'
}

/** Human-friendly fueling job status label. */
export function jobStatusLabel(status: FuelingJobStatus): string {
  const labels: Record<FuelingJobStatus, string> = {
    queued: 'Queued',
    in_progress: 'In progress',
    complete: 'Complete',
  }
  return labels[status]
}

/** Pill tone for a fueling job status. */
export function jobStatusTone(status: FuelingJobStatus): Tone {
  switch (status) {
    case 'queued':
      return 'warn'
    case 'in_progress':
      return 'ok'
    case 'complete':
      return 'muted'
  }
}

/** Human-friendly QC test status label. */
export function qcStatusLabel(status: QcTestStatus): string {
  const labels: Record<QcTestStatus, string> = {
    pending: 'Pending',
    passed: 'Passed',
    failed: 'Failed',
  }
  return labels[status]
}

/** Pill tone for a QC test status. */
export function qcStatusTone(status: QcTestStatus): Tone {
  switch (status) {
    case 'pending':
      return 'warn'
    case 'passed':
      return 'ok'
    case 'failed':
      return 'urgent'
  }
}

/** Human-friendly fuel-movement label. */
export function movementLabel(type: MovementType): string {
  const labels: Record<MovementType, string> = {
    delivery: 'Delivery',
    uplift: 'Uplift',
    defuel: 'Defuel',
    adjustment: 'Adjustment',
  }
  return labels[type]
}
