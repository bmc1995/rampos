// Domain types for Module 5 — Damage Reporting & Safety.
//
// Ground damage is one of the highest-cost liability events in FBO operations,
// so the module produces a defensible, timestamped record at every step:
// pre-existing damage documented on arrival, near-miss / ground-damage
// incidents routed to a manager for sign-off, and daily equipment inspections
// with an out-of-service lockout. These model the shape the (separate) backend
// API will serve; `safetyClient.ts` returns placeholder data in this shape
// today. Aircraft-diagram zones live in `aircraftZones.ts`; equipment
// inspection templates in `equipmentChecklists.ts`.

// ---------- Pre-existing damage documentation ----------

/** A region on the aircraft diagram — see `AIRCRAFT_ZONES` for geometry. */
export type AircraftZoneId =
  | 'nose'
  | 'fuselage'
  | 'left_wing'
  | 'right_wing'
  | 'left_engine'
  | 'right_engine'
  | 'empennage'
  | 'landing_gear'

export type DamageSeverity = 'minor' | 'moderate' | 'major'

/**
 * Damage found on an aircraft before any service work begins. Timestamped and
 * geo-stamped on capture, stored to the aircraft record, and flagged to the
 * supervisor and customer.
 */
export interface DamageReport {
  id: string
  tailNumber: string
  aircraftType: string
  /** Where on the airframe — one or more diagram zones. */
  zones: AircraftZoneId[]
  severity: DamageSeverity
  description: string
  /** A photo is required before a report can be filed (friction-intentional). */
  photoCaptured: boolean
  reportedBy: string
  reportedAt: string
  /** GPS stamp captured at documentation time. */
  geo: string
  flaggedToSupervisor: boolean
  customerNotified: boolean
}

/** Fields an LST supplies when documenting pre-existing damage. */
export interface NewDamageReport {
  tailNumber: string
  aircraftType: string
  zones: AircraftZoneId[]
  severity: DamageSeverity
  description: string
  photoCaptured: boolean
}

// ---------- Incident reporting ----------

export type IncidentType = 'near_miss' | 'ground_damage'

/**
 * Reported incidents auto-route to a manager for review; sign-off closes them.
 * (Two states — the auto-route means an incident is under review the moment
 * it's submitted.)
 */
export type IncidentStatus = 'under_review' | 'signed_off'

/** A near-miss or ground-damage event, with evidence and corrective action. */
export interface Incident {
  id: string
  type: IncidentType
  summary: string
  description: string
  /** Ramp position or area where it occurred. */
  location: string
  witnesses: string[]
  correctiveAction: string
  photoCaptured: boolean
  reportedBy: string
  reportedAt: string
  status: IncidentStatus
  reviewedBy: string | null
  reviewedAt: string | null
}

/** Fields supplied when reporting a new incident. */
export interface NewIncident {
  type: IncidentType
  summary: string
  description: string
  location: string
  witnesses: string[]
  correctiveAction: string
  photoCaptured: boolean
}

// ---------- Daily equipment inspection ----------

export type EquipmentKind = 'fuel_truck' | 'gpu' | 'tug' | 'towbar'

export type InspectionResult = 'pass' | 'fail'

/** One line of a pre-shift equipment inspection. */
export interface InspectionItem {
  id: string
  label: string
  result: InspectionResult | null
}

/**
 * `pending` — not yet recorded this shift.
 * `passed` — every item passed.
 * `out_of_service` — a failed item triggered a lockout + maintenance work order.
 */
export type InspectionStatus = 'pending' | 'passed' | 'out_of_service'

/** A piece of ground support equipment and its pre-shift inspection state. */
export interface EquipmentInspection {
  id: string
  equipmentLabel: string
  kind: EquipmentKind
  items: InspectionItem[]
  status: InspectionStatus
  inspectedBy: string | null
  inspectedAt: string | null
  /** Summary of failed items when out of service; null otherwise. */
  deficiency: string | null
  /** Maintenance work order raised on a failed inspection; null otherwise. */
  workOrderId: string | null
}

/** Whether every inspection item has been scored. */
export function isInspectionScored(inspection: EquipmentInspection): boolean {
  return inspection.items.every((item) => item.result !== null)
}
