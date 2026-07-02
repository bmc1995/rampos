// Data-access layer for the Ramp module.
//
// The single seam between the ramp UI and the backend. Today it returns the
// placeholder data in `mockData.ts`; when the separate API project exists, set
// `VITE_API_BASE_URL` and replace each body with the corresponding `fetch`
// call (shown in the TODO on each function). Mutations (schedule a tow,
// complete a tow, generate a handoff, ...) are applied optimistically in
// `useRamp` and will POST back through here once the API is wired up.

import {
  MOCK_AIRCRAFT,
  MOCK_GPU_UNITS,
  MOCK_HANGARS,
  MOCK_POSITIONS,
  MOCK_TOW_JOBS,
  MOCK_WINGWALKERS,
} from './mockData'
import type {
  GpuUnit,
  Hangar,
  ParkedAircraft,
  RampPosition,
  TowJob,
} from './types'

/** Base URL of the separate API project. Unset until that project exists. */
const API_BASE = import.meta.env.VITE_API_BASE_URL

/** Simulate a little network latency so loading states are exercised. */
function delay<T>(value: T, ms = 250): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

/** Surveyed parking positions — ramp stands and hangar slots. */
export async function fetchRampPositions(): Promise<RampPosition[]> {
  // TODO(api): return fetch(`${API_BASE}/ramp/positions`).then((r) => r.json())
  void API_BASE
  return delay(MOCK_POSITIONS)
}

/** Hangar registry. */
export async function fetchHangars(): Promise<Hangar[]> {
  // TODO(api): return fetch(`${API_BASE}/ramp/hangars`).then((r) => r.json())
  return delay(MOCK_HANGARS)
}

/** Every aircraft currently on the field. */
export async function fetchParkedAircraft(): Promise<ParkedAircraft[]> {
  // TODO(api): return fetch(`${API_BASE}/ramp/aircraft`).then((r) => r.json())
  return delay(MOCK_AIRCRAFT)
}

/** Ground power units and where they're staged. */
export async function fetchGpuUnits(): Promise<GpuUnit[]> {
  // TODO(api): return fetch(`${API_BASE}/ramp/gpu-units`).then((r) => r.json())
  return delay(MOCK_GPU_UNITS)
}

/** Open + recently-completed tow jobs. */
export async function fetchTowJobs(): Promise<TowJob[]> {
  // TODO(api): return fetch(`${API_BASE}/ramp/tows`).then((r) => r.json())
  return delay(MOCK_TOW_JOBS)
}

/** On-shift crew available for wingwalker assignment. */
export async function fetchWingwalkers(): Promise<string[]> {
  // TODO(api): return fetch(`${API_BASE}/ramp/wingwalkers`).then((r) => r.json())
  return delay(MOCK_WINGWALKERS)
}
