// Domain types for Module 1 — Live Arrival Board & Flight Intelligence.
//
// These model the shape of data the app expects from the (separate) backend
// API. The API is not built yet, so `arrivalsClient.ts` returns placeholder
// data in this shape; swapping in real `fetch` calls later is a one-file change.

/** Which way the flight is moving relative to this FBO. */
export type FlightDirection = 'inbound' | 'outbound'

/**
 * Lifecycle status of a flight. Inbound flights progress
 * scheduled → enroute → approaching → landed → on_blocks; outbound flights
 * progress on_blocks (at stand) → boarding → off_blocks (pushed back / away).
 * "blocked" (chocks in, at the stand) vs "unblocked" is derived from this via
 * `isBlocked()`.
 */
export type FlightStatus =
  | 'scheduled'
  | 'enroute'
  | 'approaching'
  | 'landed'
  | 'on_blocks'
  | 'boarding'
  | 'off_blocks'

export interface Flight {
  id: string
  direction: FlightDirection
  /** Aircraft registration / tail number, e.g. "N550GD". */
  tailNumber: string
  /** Human-friendly aircraft type, e.g. "Gulfstream G650". */
  aircraftType: string
  /** ICAO of the other end of the trip (origin for inbound, dest for outbound). */
  originIcao?: string
  destinationIcao?: string
  status: FlightStatus
  /** Filed/scheduled time (ISO 8601). */
  scheduledTime: string
  /**
   * Best current estimate (ISO 8601). For inbound this is the ETA; for outbound
   * it is the estimated block-off time. Countdowns are computed against this.
   */
  estimatedTime: string
  /** Assigned ramp/parking position once known, e.g. "F4". */
  parkingPosition?: string
}

/** Fuel type codes commonly dispensed at an FBO. */
export type FuelType = 'Jet-A' | 'Jet-A+Prist' | '100LL'

/** Loyalty tier surfaced to prioritize service and set expectations. */
export type LoyaltyTier = 'Platinum' | 'Gold' | 'Silver' | 'Standard'

export interface FuelPreference {
  fuelType: FuelType
  /** Typical uplift in US gallons, if known. */
  typicalQuantityGal?: number
  /** Preferred into-plane / handling note, e.g. "Single-point, no ladder". */
  note?: string
}

/**
 * Customer intelligence surfaced automatically when a known tail number
 * appears on the board.
 */
export interface CustomerProfile {
  tailNumber: string
  /** Operator / owner name, e.g. "NetJets" or "Acme Industries". */
  operatorName: string
  loyaltyTier: LoyaltyTier
  vip: boolean
  fuelPreference?: FuelPreference
  /** Free-form handling notes shown to the crew. */
  handlingNotes: string[]
}

/** Coarse VFR/IFR flight category, color-coded on the board. */
export type FlightCategory = 'VFR' | 'MVFR' | 'IFR' | 'LIFR'

/** Current field weather for the arrival board overlay. */
export interface Weather {
  /** Reporting station ICAO, e.g. "KSDL". */
  stationIcao: string
  /** Observation time (ISO 8601). */
  observedAt: string
  windDirDeg: number
  windSpeedKt: number
  gustKt?: number
  visibilitySm: number
  tempC: number
  dewpointC: number
  category: FlightCategory
  /** Short conditions summary, e.g. "Few clouds 12,000". */
  summary: string
  /** Set when precipitation is present/expected — drives the alert banner. */
  precipitationAlert?: string
  /** True when conditions warrant a de-ice hold on departures. */
  deiceHold: boolean
}

/** Whether the aircraft is currently on blocks (at the stand, chocks in). */
export function isBlocked(status: FlightStatus): boolean {
  return status === 'on_blocks'
}
