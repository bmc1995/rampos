import { useCallback, useEffect, useState } from 'react'
import { defaultTowRoute, findClearanceConflicts, formatFeet } from './format'
import {
  fetchGpuUnits,
  fetchHangars,
  fetchParkedAircraft,
  fetchRampPositions,
  fetchTowJobs,
  fetchWingwalkers,
} from './rampClient'
import { buildTowChecklist } from './towChecklist'
import {
  canStartTow,
  type GpuUnit,
  type Hangar,
  type HandoffReport,
  type ParkedAircraft,
  type RampPosition,
  type TowJob,
} from './types'

export interface RampState {
  positions: RampPosition[]
  hangars: Hangar[]
  aircraft: ParkedAircraft[]
  gpuUnits: GpuUnit[]
  tows: TowJob[]
  wingwalkers: string[]
  /** Handoff snapshots generated this session. */
  handoffs: HandoffReport[]
  loading: boolean
  error: string | null
  refresh: () => void
  /** Schedule a tow of an aircraft to a free, in-envelope position. */
  createTow: (aircraftId: string, toPositionId: string) => void
  assignWingwalker: (towId: string, wingwalker: string) => void
  toggleChecklistItem: (towId: string, itemId: string) => void
  /** Begin a tow — no-op until a wingwalker is set and the checklist done. */
  startTow: (towId: string) => void
  /** Finish a tow and set the aircraft at its destination. */
  completeTow: (towId: string) => void
  /** Snapshot the current ramp state as a shift-handoff report. */
  generateHandoff: (generatedBy: string) => void
  acknowledgeHandoff: (handoffId: string, acknowledgedBy: string) => void
}

let seq = 0

/**
 * Loads the Ramp module's data and exposes optimistic mutations. Like the
 * fueling module this loads once (no poll) so session mutations — a completed
 * tow, a generated handoff — aren't reverted by placeholder data; writes will
 * flow through `rampClient` once the backend exists.
 */
export function useRamp(): RampState {
  const [positions, setPositions] = useState<RampPosition[]>([])
  const [hangars, setHangars] = useState<Hangar[]>([])
  const [aircraft, setAircraft] = useState<ParkedAircraft[]>([])
  const [gpuUnits, setGpuUnits] = useState<GpuUnit[]>([])
  const [tows, setTows] = useState<TowJob[]>([])
  const [wingwalkers, setWingwalkers] = useState<string[]>([])
  const [handoffs, setHandoffs] = useState<HandoffReport[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const [
        nextPositions,
        nextHangars,
        nextAircraft,
        nextGpuUnits,
        nextTows,
        nextWingwalkers,
      ] = await Promise.all([
        fetchRampPositions(),
        fetchHangars(),
        fetchParkedAircraft(),
        fetchGpuUnits(),
        fetchTowJobs(),
        fetchWingwalkers(),
      ])
      setPositions(nextPositions)
      setHangars(nextHangars)
      setAircraft(nextAircraft)
      setGpuUnits(nextGpuUnits)
      setTows(nextTows)
      setWingwalkers(nextWingwalkers)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load ramp data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // `load` only sets state after awaiting the fetches — not a synchronous
    // in-effect setState, which the lint rule can't see past the await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load()
  }, [load])

  const createTow = useCallback(
    (aircraftId: string, toPositionId: string) => {
      const subject = aircraft.find((a) => a.id === aircraftId)
      const destination = positions.find((p) => p.id === toPositionId)
      if (!subject || !destination) return
      const tow: TowJob = {
        id: `tow_${Date.now()}_${seq++}`,
        aircraftId,
        tailNumber: subject.tailNumber,
        aircraftType: subject.aircraftType,
        fromPositionId: subject.positionId,
        toPositionId,
        route: defaultTowRoute(subject.positionId, destination),
        wingwalker: null,
        checklist: buildTowChecklist(subject.aircraftType),
        status: 'scheduled',
        createdAt: new Date().toISOString(),
        startedAt: null,
        completedAt: null,
      }
      setTows((prev) => [tow, ...prev])
    },
    [aircraft, positions],
  )

  const assignWingwalker = useCallback((towId: string, wingwalker: string) => {
    setTows((prev) =>
      prev.map((t) =>
        t.id === towId && t.status === 'scheduled' ? { ...t, wingwalker } : t,
      ),
    )
  }, [])

  const toggleChecklistItem = useCallback((towId: string, itemId: string) => {
    setTows((prev) =>
      prev.map((t) =>
        t.id === towId && t.status === 'scheduled'
          ? {
              ...t,
              checklist: t.checklist.map((item) =>
                item.id === itemId ? { ...item, done: !item.done } : item,
              ),
            }
          : t,
      ),
    )
  }, [])

  const startTow = useCallback((towId: string) => {
    setTows((prev) =>
      prev.map((t) =>
        t.id === towId && t.status === 'scheduled' && canStartTow(t)
          ? { ...t, status: 'in_progress', startedAt: new Date().toISOString() }
          : t,
      ),
    )
  }, [])

  const completeTow = useCallback(
    (towId: string) => {
      const tow = tows.find((t) => t.id === towId)
      if (!tow || tow.status !== 'in_progress') return
      const completedAt = new Date().toISOString()
      setTows((prev) =>
        prev.map((t) =>
          t.id === towId ? { ...t, status: 'complete', completedAt } : t,
        ),
      )
      setAircraft((prev) =>
        prev.map((a) =>
          a.id === tow.aircraftId
            ? { ...a, positionId: tow.toPositionId, parkedAt: completedAt }
            : a,
        ),
      )
    },
    [tows],
  )

  const generateHandoff = useCallback(
    (generatedBy: string) => {
      const conflicts = findClearanceConflicts(aircraft, positions)
      setHandoffs((prev) => [
        {
          id: `ho_${Date.now()}_${seq++}`,
          generatedAt: new Date().toISOString(),
          generatedBy,
          aircraft: aircraft.map((a) => ({
            tailNumber: a.tailNumber,
            aircraftType: a.aircraftType,
            positionId: a.positionId,
            overnight: a.overnight,
            pendingServices: [...a.pendingServices],
          })),
          openTows: tows
            .filter((t) => t.status !== 'complete')
            .map((t) => `${t.tailNumber} · ${t.fromPositionId} → ${t.toPositionId}`),
          conflicts: conflicts.map(
            (c) =>
              `${c.aircraft.tailNumber} at ${c.position.id} — ${formatFeet(c.overByFt)} over the stand limit`,
          ),
          acknowledgedBy: null,
        },
        ...prev,
      ])
    },
    [aircraft, positions, tows],
  )

  const acknowledgeHandoff = useCallback(
    (handoffId: string, acknowledgedBy: string) => {
      setHandoffs((prev) =>
        prev.map((h) => (h.id === handoffId ? { ...h, acknowledgedBy } : h)),
      )
    },
    [],
  )

  return {
    positions,
    hangars,
    aircraft,
    gpuUnits,
    tows,
    wingwalkers,
    handoffs,
    loading,
    error,
    refresh: load,
    createTow,
    assignWingwalker,
    toggleChecklistItem,
    startTow,
    completeTow,
    generateHandoff,
    acknowledgeHandoff,
  }
}
