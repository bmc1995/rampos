// Domain types for Module 2 — Service Request & Task Dispatch.
//
// A service request (raised by a front-desk CSR, or generated automatically
// when an aircraft arrives) becomes a `ServiceTask` — the "task card" that is
// dispatched to line crew. These model the shape the (separate) backend API
// will serve; `dispatchClient.ts` returns placeholder data in this shape today.

/** A line-service item that can be requested on a task card. */
export type ServiceType =
  | 'fuel'
  | 'oil'
  | 'lavatory'
  | 'water'
  | 'gpu'
  | 'deice'
  | 'baggage'

/** One requested service plus an optional free-text detail (e.g. fuel uplift). */
export interface ServiceItem {
  type: ServiceType
  /** Detail shown under the service, e.g. "Jet-A · ~800 gal" or "Single-point". */
  detail?: string
}

/**
 * Lifecycle of a task card. Progresses
 * queued → accepted → in_progress → complete. "Unaccepted" (still `queued`)
 * past a time threshold is what drives escalation alerts.
 */
export type TaskStatus = 'queued' | 'accepted' | 'in_progress' | 'complete'

/**
 * Crew priority level. Arriving jets and VIPs jump the queue over parked
 * transients — see `PRIORITY_RANK` in `queue.ts` for the ordering.
 */
export type TaskPriority = 'critical' | 'high' | 'normal' | 'low'

/** Coarse ramp area, used as a proximity proxy for auto-assignment. */
export type RampZone = 'north' | 'south' | 'hangar'

/** A line service technician available for dispatch. */
export interface CrewMember {
  id: string
  name: string
  /** Whether the tech is currently clocked in and dispatchable. */
  onShift: boolean
  /** Ramp zone the tech is working — matched against a task's zone. */
  zone: RampZone
}

/** A dispatchable task card generated from a service request. */
export interface ServiceTask {
  id: string
  tailNumber: string
  aircraftType: string
  parkingPosition: string
  zone: RampZone
  services: ServiceItem[]
  /** Free-form instructions surfaced to the crew, if any. */
  specialInstructions?: string
  vip: boolean
  priority: TaskPriority
  status: TaskStatus
  /** Assigned crew member id, or null while unassigned. */
  assignedCrewId: string | null
  /** Estimated block on/off time (ISO 8601) — the service deadline. */
  blockTime: string
  /** Who raised the request — a CSR name, or "System" when auto-generated. */
  requestedBy: string
  createdAt: string
  /** Status timestamps (ISO 8601), filled in as the task progresses. */
  acceptedAt: string | null
  startedAt: string | null
  completedAt: string | null
}

/** Fields a CSR supplies when creating a new service request. */
export interface NewServiceRequest {
  tailNumber: string
  aircraftType: string
  parkingPosition: string
  zone: RampZone
  services: ServiceItem[]
  specialInstructions?: string
  vip: boolean
  priority: TaskPriority
  /** Minutes from now until the estimated block time. */
  minutesToBlock: number
  requestedBy: string
}

/** Whether a task is being actively worked (accepted or in progress). */
export function isActive(status: TaskStatus): boolean {
  return status === 'accepted' || status === 'in_progress'
}
