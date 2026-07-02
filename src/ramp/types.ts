// Domain types for Module 4 — Aircraft Movement & Ramp Management.
//
// A spatial layer for the ramp and hangars: parking positions, the aircraft
// occupying them, tow jobs that move aircraft between positions, and the
// shift-handoff snapshot that externalizes ramp state at crew change. These
// model the shape the (separate) backend API will serve; `rampClient.ts`
// returns placeholder data in this shape today. Aircraft-specific tow
// checklists live in `towChecklist.ts`.

/** Field areas a position can sit in — used to group the ramp map. */
export type RampArea = 'north' | 'south' | 'heavy' | 'hangar'

/** A parking position: an open-ramp stand or a hangar slot. */
export interface RampPosition {
  /** Stand label, e.g. "F4" or "H1-2" — the id other modules reference. */
  id: string
  area: RampArea
  /** Owning hangar for `hangar` positions; null for open-ramp stands. */
  hangarId: string | null
  /**
   * Largest wingspan (ft) the position accepts with safe clearance to its
   * neighbors, from the ramp survey. Checked against the aircraft model
   * database to raise wing-clearance alerts.
   */
  maxWingspanFt: number
}

export interface Hangar {
  id: string
  label: string
  /** Operational note surfaced on the hangar board, e.g. door dimensions. */
  note?: string
}

/** An aircraft currently on the field, occupying one position. */
export interface ParkedAircraft {
  id: string
  tailNumber: string
  aircraftType: string
  /** Wingspan (ft) from the aircraft model database. */
  wingspanFt: number
  positionId: string
  /** Remain-overnight aircraft — flagged on the map and shift handoff. */
  overnight: boolean
  /** Services still owed, surfaced on the shift-handoff snapshot. */
  pendingServices: string[]
  /** When the aircraft was set at its current position. */
  parkedAt: string
}

/** A ground power unit staged on the field, drawn on the ramp map. */
export interface GpuUnit {
  id: string
  label: string
  /** Position the unit is currently staged at. */
  positionId: string
}

// ---------- Tow log ----------

/** Lifecycle of a tow: scheduled → in_progress → complete. */
export type TowStatus = 'scheduled' | 'in_progress' | 'complete'

/** One line of an aircraft-specific tow checklist. */
export interface TowChecklistItem {
  id: string
  label: string
  done: boolean
}

/** A documented aircraft movement between two positions. */
export interface TowJob {
  id: string
  aircraftId: string
  tailNumber: string
  aircraftType: string
  fromPositionId: string
  toPositionId: string
  /** Route documentation, e.g. "G1 → G2 via taxilane G". */
  route: string
  /** Assigned wingwalker — required (with a complete checklist) to start. */
  wingwalker: string | null
  /** Aircraft-specific checklist, completed before the tow starts. */
  checklist: TowChecklistItem[]
  status: TowStatus
  createdAt: string
  startedAt: string | null
  completedAt: string | null
}

/** Whether a tow is cleared to start: wingwalker set, checklist complete. */
export function canStartTow(tow: TowJob): boolean {
  return tow.wingwalker !== null && tow.checklist.every((item) => item.done)
}

// ---------- Shift handoff ----------

/** One aircraft line within a handoff snapshot. */
export interface HandoffAircraftLine {
  tailNumber: string
  aircraftType: string
  positionId: string
  overnight: boolean
  pendingServices: string[]
}

/** An auto-generated ramp-state report taken at shift end. */
export interface HandoffReport {
  id: string
  generatedAt: string
  generatedBy: string
  /** Every aircraft on the field at snapshot time. */
  aircraft: HandoffAircraftLine[]
  /** Open tows at snapshot time, e.g. "N410RM · H1-2 → D3". */
  openTows: string[]
  /** Active wing-clearance conflicts at snapshot time. */
  conflicts: string[]
  /** Receiving supervisor — the handoff stays open until acknowledged. */
  acknowledgedBy: string | null
}

/** Spare wingspan clearance (ft) at a position; negative means a conflict. */
export function clearanceMarginFt(
  wingspanFt: number,
  position: RampPosition,
): number {
  return position.maxWingspanFt - wingspanFt
}
