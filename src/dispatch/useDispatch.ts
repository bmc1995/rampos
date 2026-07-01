import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchCrew, fetchTasks } from './dispatchClient'
import { pickAutoAssignee } from './queue'
import type {
  CrewMember,
  NewServiceRequest,
  ServiceTask,
  TaskStatus,
} from './types'

export interface DispatchState {
  tasks: ServiceTask[]
  crew: CrewMember[]
  /** Crew keyed by id for O(1) lookup when rendering assignments. */
  crewById: Map<string, CrewMember>
  loading: boolean
  error: string | null
  refresh: () => void
  /** Pre-assign a task to a specific tech (supervisor action). */
  assignTask: (taskId: string, crewId: string) => void
  /** Auto-assign by proximity + workload; no-op if no one is on shift. */
  autoAssignTask: (taskId: string) => void
  /** Accept a queued task; auto-assigns first if still unassigned. */
  acceptTask: (taskId: string) => void
  /** Mark an accepted task as started (in progress). */
  startTask: (taskId: string) => void
  /** Mark an in-progress task complete. */
  completeTask: (taskId: string) => void
  /** Create a new service request (front-desk CSR action). */
  createRequest: (input: NewServiceRequest) => void
}

let requestSeq = 0

/**
 * Loads the dispatch board's data (tasks + crew) and re-polls on an interval,
 * mirroring how it will consume the API's REST endpoints (a WebSocket/Realtime
 * channel can replace the poll later). Task mutations are applied optimistically
 * to local state — swap in `dispatchClient` writes once the backend exists.
 */
export function useDispatch(pollMs = 30_000): DispatchState {
  const [tasks, setTasks] = useState<ServiceTask[]>([])
  const [crew, setCrew] = useState<CrewMember[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const [nextTasks, nextCrew] = await Promise.all([fetchTasks(), fetchCrew()])
      setTasks(nextTasks)
      setCrew(nextCrew)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dispatch data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // `load` only sets state after awaiting the fetches — not a synchronous
    // in-effect setState, which the lint rule can't see past the await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load()
    const id = setInterval(() => void load(), pollMs)
    return () => clearInterval(id)
  }, [load, pollMs])

  const crewById = useMemo(
    () => new Map(crew.map((c) => [c.id, c])),
    [crew],
  )

  /** Apply a partial update to one task by id. */
  const patchTask = useCallback(
    (taskId: string, patch: (task: ServiceTask) => ServiceTask) => {
      setTasks((prev) => prev.map((t) => (t.id === taskId ? patch(t) : t)))
    },
    [],
  )

  const assignTask = useCallback(
    (taskId: string, crewId: string) => {
      patchTask(taskId, (t) => ({ ...t, assignedCrewId: crewId }))
    },
    [patchTask],
  )

  const autoAssignTask = useCallback(
    (taskId: string) => {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== taskId) return t
          const pick = pickAutoAssignee(t, crew, prev)
          return pick ? { ...t, assignedCrewId: pick.id } : t
        }),
      )
    },
    [crew],
  )

  const acceptTask = useCallback(
    (taskId: string) => {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== taskId) return t
          const assignedCrewId =
            t.assignedCrewId ?? pickAutoAssignee(t, crew, prev)?.id ?? null
          return {
            ...t,
            assignedCrewId,
            status: 'accepted' as TaskStatus,
            acceptedAt: new Date().toISOString(),
          }
        }),
      )
    },
    [crew],
  )

  const startTask = useCallback(
    (taskId: string) => {
      patchTask(taskId, (t) => ({
        ...t,
        status: 'in_progress',
        startedAt: new Date().toISOString(),
      }))
    },
    [patchTask],
  )

  const completeTask = useCallback(
    (taskId: string) => {
      patchTask(taskId, (t) => ({
        ...t,
        status: 'complete',
        completedAt: new Date().toISOString(),
      }))
    },
    [patchTask],
  )

  const createRequest = useCallback((input: NewServiceRequest) => {
    const now = new Date()
    const task: ServiceTask = {
      id: `t_new_${Date.now()}_${requestSeq++}`,
      tailNumber: input.tailNumber,
      aircraftType: input.aircraftType,
      parkingPosition: input.parkingPosition,
      zone: input.zone,
      services: input.services,
      specialInstructions: input.specialInstructions,
      vip: input.vip,
      priority: input.priority,
      status: 'queued',
      assignedCrewId: null,
      blockTime: new Date(now.getTime() + input.minutesToBlock * 60_000).toISOString(),
      requestedBy: input.requestedBy,
      createdAt: now.toISOString(),
      acceptedAt: null,
      startedAt: null,
      completedAt: null,
    }
    setTasks((prev) => [task, ...prev])
  }, [])

  return {
    tasks,
    crew,
    crewById,
    loading,
    error,
    refresh: load,
    assignTask,
    autoAssignTask,
    acceptTask,
    startTask,
    completeTask,
    createRequest,
  }
}
