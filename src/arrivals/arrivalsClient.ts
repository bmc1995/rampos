// Data-access layer for the Live Arrival Board.
//
// This is the single seam between the UI and the backend. Today it returns the
// placeholder data in `mockData.ts`; when the separate API project exists, set
// `VITE_API_BASE_URL` and replace each body with the corresponding `fetch`
// call (shown in the TODO on each function). Nothing else in the app needs to
// change — components and hooks only ever import from here.

import { MOCK_CUSTOMERS, MOCK_FLIGHTS, MOCK_WEATHER } from './mockData'
import type { CustomerProfile, Flight, Weather } from './types'

/**
 * Base URL of the separate API project. Unset until that project exists — see
 * `.env.example`. Read here so the wiring is obvious once the backend is ready.
 */
const API_BASE = import.meta.env.VITE_API_BASE_URL

/** Simulate a little network latency so loading states are exercised. */
function delay<T>(value: T, ms = 250): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

/** Live arrival/departure feed. */
export async function fetchFlights(): Promise<Flight[]> {
  // TODO(api): return fetch(`${API_BASE}/flights`).then((r) => r.json())
  void API_BASE
  return delay(MOCK_FLIGHTS)
}

/** All known customer profiles, keyed downstream by tail number. */
export async function fetchCustomers(): Promise<CustomerProfile[]> {
  // TODO(api): return fetch(`${API_BASE}/customers`).then((r) => r.json())
  return delay(MOCK_CUSTOMERS)
}

/** Current field weather for the overlay. */
export async function fetchWeather(): Promise<Weather> {
  // TODO(api): return fetch(`${API_BASE}/weather`).then((r) => r.json())
  return delay(MOCK_WEATHER)
}
