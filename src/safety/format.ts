// Pure display/derivation helpers for the Safety module. No React, no I/O.

import { zoneLabels } from './aircraftZones'
import { equipmentKindLabel } from './equipmentChecklists'
import type {
  DamageSeverity,
  Incident,
  IncidentStatus,
  IncidentType,
  InspectionStatus,
} from './types'

/** CSS class suffix used to color pills/borders. */
export type Tone = 'ok' | 'warn' | 'urgent' | 'muted'

/** Short calendar date, e.g. "Jun 30". */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString([], { month: 'short', day: 'numeric' })
}

/** Date + wall-clock time, e.g. "Jun 30, 14:05". */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** Human-friendly damage severity label. */
export function severityLabel(severity: DamageSeverity): string {
  const labels: Record<DamageSeverity, string> = {
    minor: 'Minor',
    moderate: 'Moderate',
    major: 'Major',
  }
  return labels[severity]
}

/** Pill/diagram tone for a damage severity. */
export function severityTone(severity: DamageSeverity): Tone {
  switch (severity) {
    case 'minor':
      return 'muted'
    case 'moderate':
      return 'warn'
    case 'major':
      return 'urgent'
  }
}

/** Human-friendly incident type label. */
export function incidentTypeLabel(type: IncidentType): string {
  return type === 'near_miss' ? 'Near miss' : 'Ground damage'
}

/** Human-friendly incident status label. */
export function incidentStatusLabel(status: IncidentStatus): string {
  return status === 'signed_off' ? 'Signed off' : 'Under review'
}

/** Pill tone for an incident status. */
export function incidentStatusTone(status: IncidentStatus): Tone {
  return status === 'signed_off' ? 'ok' : 'warn'
}

/** Human-friendly inspection status label. */
export function inspectionStatusLabel(status: InspectionStatus): string {
  const labels: Record<InspectionStatus, string> = {
    pending: 'Not inspected',
    passed: 'Passed',
    out_of_service: 'Out of service',
  }
  return labels[status]
}

/** Pill/border tone for an inspection status. */
export function inspectionStatusTone(status: InspectionStatus): Tone {
  switch (status) {
    case 'pending':
      return 'warn'
    case 'passed':
      return 'ok'
    case 'out_of_service':
      return 'urgent'
  }
}

/**
 * Plain-text incident report, formatted for insurance / airport-authority
 * submission. The Incidents panel offers this as a downloadable export.
 */
export function buildIncidentExport(incident: Incident): string {
  const lines = [
    'GROUND SAFETY INCIDENT REPORT',
    '='.repeat(40),
    `Reference:        ${incident.id}`,
    `Type:             ${incidentTypeLabel(incident.type)}`,
    `Summary:          ${incident.summary}`,
    `Location:         ${incident.location}`,
    `Reported by:      ${incident.reportedBy}`,
    `Reported at:      ${formatDateTime(incident.reportedAt)}`,
    `Status:           ${incidentStatusLabel(incident.status)}`,
    incident.reviewedBy
      ? `Signed off by:    ${incident.reviewedBy} (${
          incident.reviewedAt ? formatDateTime(incident.reviewedAt) : ''
        })`
      : 'Signed off by:    —',
    `Photo evidence:   ${incident.photoCaptured ? 'On file' : 'None'}`,
    `Witnesses:        ${
      incident.witnesses.length > 0 ? incident.witnesses.join(', ') : 'None'
    }`,
    '',
    'DESCRIPTION',
    '-'.repeat(40),
    incident.description,
    '',
    'CORRECTIVE ACTION',
    '-'.repeat(40),
    incident.correctiveAction || '—',
  ]
  return lines.join('\n')
}

// Re-export label helpers used by components, so they import from one place.
export { zoneLabels, equipmentKindLabel }
