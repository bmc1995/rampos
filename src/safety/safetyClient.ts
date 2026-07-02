// Data-access layer for the Safety module.
//
// The single seam between the safety UI and the backend. Today it returns the
// placeholder data in `mockData.ts`; when the separate API project exists, set
// `VITE_API_BASE_URL` and replace each body with the corresponding `fetch`
// call (shown in the TODO on each function). Mutations (file a damage report,
// report an incident, sign off, record an inspection, ...) are applied
// optimistically in `useSafety` and will POST back through here once the API
// is wired up.

import {
  MOCK_DAMAGE_REPORTS,
  MOCK_EQUIPMENT_INSPECTIONS,
  MOCK_INCIDENTS,
} from './mockData'
import type { DamageReport, EquipmentInspection, Incident } from './types'

/** Base URL of the separate API project. Unset until that project exists. */
const API_BASE = import.meta.env.VITE_API_BASE_URL

/** Simulate a little network latency so loading states are exercised. */
function delay<T>(value: T, ms = 250): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

/** Documented pre-existing damage reports. */
export async function fetchDamageReports(): Promise<DamageReport[]> {
  // TODO(api): return fetch(`${API_BASE}/safety/damage`).then((r) => r.json())
  void API_BASE
  return delay(MOCK_DAMAGE_REPORTS)
}

/** Near-miss and ground-damage incident reports. */
export async function fetchIncidents(): Promise<Incident[]> {
  // TODO(api): return fetch(`${API_BASE}/safety/incidents`).then((r) => r.json())
  return delay(MOCK_INCIDENTS)
}

/** Daily equipment inspections and their lockout/work-order state. */
export async function fetchEquipmentInspections(): Promise<EquipmentInspection[]> {
  // TODO(api): return fetch(`${API_BASE}/safety/equipment`).then((r) => r.json())
  return delay(MOCK_EQUIPMENT_INSPECTIONS)
}
