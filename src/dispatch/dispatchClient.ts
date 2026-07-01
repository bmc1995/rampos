// Data-access layer for Service Request & Task Dispatch.
//
// The single seam between the dispatch UI and the backend. Today it returns the
// placeholder data in `mockData.ts`; when the separate API project exists, set
// `VITE_API_BASE_URL` and replace each body with the corresponding `fetch`
// call (shown in the TODO on each function). Task mutations (accept, assign,
// complete, create) are applied optimistically in `useDispatch` — mirroring the
// offline-first "optimistic UI + background sync" architecture — and will POST
// back through here once the API is wired up.

import { MOCK_CREW, MOCK_TASKS } from './mockData'
import type { CrewMember, ServiceTask } from './types'

/** Base URL of the separate API project. Unset until that project exists. */
const API_BASE = import.meta.env.VITE_API_BASE_URL

/** Simulate a little network latency so loading states are exercised. */
function delay<T>(value: T, ms = 250): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

/** Open + recently-completed service tasks. */
export async function fetchTasks(): Promise<ServiceTask[]> {
  // TODO(api): return fetch(`${API_BASE}/tasks`).then((r) => r.json())
  void API_BASE
  return delay(MOCK_TASKS)
}

/** The crew roster used for assignment and workload balancing. */
export async function fetchCrew(): Promise<CrewMember[]> {
  // TODO(api): return fetch(`${API_BASE}/crew`).then((r) => r.json())
  return delay(MOCK_CREW)
}
