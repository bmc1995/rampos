// Domain types for Module 3 — Fueling Workflow & Quality Control.
//
// Fueling is the highest-revenue, highest-liability line-service activity, so
// every step is documented. These model the shape the (separate) backend API
// will serve; `fuelingClient.ts` returns placeholder data in this shape today.
// The guided-workflow state machine that produces a `FuelingRecord` lives in
// `workflowSteps.ts`.

/** Fuel grades an FBO dispenses. */
export type FuelType = 'Jet-A' | 'Jet-A+Prist' | '100LL'

// ---------- Fueling jobs & completed fuel log ----------

export type FuelingJobStatus = 'queued' | 'in_progress' | 'complete'

/** A requested fueling, tied to an aircraft and a fuel truck. */
export interface FuelingJob {
  id: string
  tailNumber: string
  aircraftType: string
  parkingPosition: string
  fuelType: FuelType
  /** Uplift requested, in US gallons. */
  requestedGal: number
  /** Fuel truck assigned to the job, e.g. "TRK-1". */
  truckId: string
  status: FuelingJobStatus
  createdAt: string
  completedAt: string | null
}

/**
 * The immutable record produced when a fueling completes — the "fuel log" entry
 * that reconciles against billing/accounting.
 */
export interface FuelingRecord {
  jobId: string
  tailNumber: string
  fuelType: FuelType
  requestedGal: number
  dispensedGal: number
  sumpResult: 'pass' | 'fail'
  releasedBy: string
  releaseMethod: 'signature' | 'nfc'
  startedAt: string
  completedAt: string
}

// ---------- Quality control ----------

export type QcResult = 'pass' | 'fail'

/** One measured parameter within a daily QC test. */
export interface QcParameter {
  id: string
  label: string
  /** Acceptance spec, e.g. "≤ 30 ppm free water". */
  spec: string
  result: QcResult | null
}

export type QcTestStatus = 'pending' | 'passed' | 'failed'

/** A daily fuel quality test per API RP 1581 / NATA standards. */
export interface QcTest {
  id: string
  date: string
  truckId: string
  fuelType: FuelType
  /** Governing standard, e.g. "API RP 1581 / NATA". */
  standard: string
  parameters: QcParameter[]
  status: QcTestStatus
  performedBy: string | null
}

/** A filter/monitor element with a service life, tracked for replacement. */
export interface FilterElement {
  id: string
  location: string
  fuelType: FuelType
  installedAt: string
  /** Service life in days before replacement is due. */
  replaceIntervalDays: number
}

export type ContaminationStatus = 'open' | 'reported'

/** A fuel contamination event; generating an incident report closes it out. */
export interface ContaminationEvent {
  id: string
  detectedAt: string
  /** Source of the contamination — a truck or tank id. */
  source: string
  fuelType: FuelType
  description: string
  status: ContaminationStatus
  incidentReportId: string | null
}

// ---------- Fuel inventory ----------

export interface FuelTank {
  id: string
  label: string
  fuelType: FuelType
  capacityGal: number
  currentGal: number
  /** At or below this level, the tank raises a low-level alert. */
  lowThresholdGal: number
}

export type MovementType = 'delivery' | 'uplift' | 'defuel' | 'adjustment'

/** A fuel-farm movement for reconciliation with billing/accounting. */
export interface FuelMovement {
  id: string
  at: string
  type: MovementType
  fuelType: FuelType
  /** Signed gallons: positive into the farm, negative dispensed/out. */
  gal: number
  /** Reference — job id, delivery ticket, or note. */
  reference: string
}

/** Whether a tank has dropped to or below its low-level threshold. */
export function isTankLow(tank: FuelTank): boolean {
  return tank.currentGal <= tank.lowThresholdGal
}
