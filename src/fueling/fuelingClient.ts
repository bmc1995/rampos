// Data-access layer for the Fueling module.
//
// The single seam between the fueling UI and the backend. Today it returns the
// placeholder data in `mockData.ts`; when the separate API project exists, set
// `VITE_API_BASE_URL` and replace each body with the corresponding `fetch` call
// (shown in the TODO on each function). Mutations (complete a fueling, record a
// QC test, generate an incident report, ...) are applied optimistically in
// `useFueling` and will POST back through here once the API is wired up.

import {
  MOCK_CONTAMINATION_EVENTS,
  MOCK_FILTER_ELEMENTS,
  MOCK_FUELING_JOBS,
  MOCK_FUEL_MOVEMENTS,
  MOCK_FUEL_TANKS,
  MOCK_QC_TESTS,
} from './mockData'
import type {
  ContaminationEvent,
  FilterElement,
  FuelMovement,
  FuelTank,
  FuelingJob,
  QcTest,
} from './types'

/** Base URL of the separate API project. Unset until that project exists. */
const API_BASE = import.meta.env.VITE_API_BASE_URL

/** Simulate a little network latency so loading states are exercised. */
function delay<T>(value: T, ms = 250): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

/** Open + recently-completed fueling jobs. */
export async function fetchFuelingJobs(): Promise<FuelingJob[]> {
  // TODO(api): return fetch(`${API_BASE}/fueling/jobs`).then((r) => r.json())
  void API_BASE
  return delay(MOCK_FUELING_JOBS)
}

/** Daily QC test logs per truck/fuel grade. */
export async function fetchQcTests(): Promise<QcTest[]> {
  // TODO(api): return fetch(`${API_BASE}/fueling/qc-tests`).then((r) => r.json())
  return delay(MOCK_QC_TESTS)
}

/** Filter/monitor elements tracked for replacement. */
export async function fetchFilterElements(): Promise<FilterElement[]> {
  // TODO(api): return fetch(`${API_BASE}/fueling/filters`).then((r) => r.json())
  return delay(MOCK_FILTER_ELEMENTS)
}

/** Open + reported contamination events. */
export async function fetchContaminationEvents(): Promise<ContaminationEvent[]> {
  // TODO(api): return fetch(`${API_BASE}/fueling/contamination`).then((r) => r.json())
  return delay(MOCK_CONTAMINATION_EVENTS)
}

/** Fuel-farm tank levels. */
export async function fetchFuelTanks(): Promise<FuelTank[]> {
  // TODO(api): return fetch(`${API_BASE}/fueling/tanks`).then((r) => r.json())
  return delay(MOCK_FUEL_TANKS)
}

/** Fuel movement ledger for reconciliation. */
export async function fetchFuelMovements(): Promise<FuelMovement[]> {
  // TODO(api): return fetch(`${API_BASE}/fueling/movements`).then((r) => r.json())
  return delay(MOCK_FUEL_MOVEMENTS)
}
