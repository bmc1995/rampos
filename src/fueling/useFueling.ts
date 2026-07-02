import { useCallback, useEffect, useState } from 'react'
import {
  fetchContaminationEvents,
  fetchFilterElements,
  fetchFuelMovements,
  fetchFuelTanks,
  fetchFuelingJobs,
  fetchQcTests,
} from './fuelingClient'
import type {
  ContaminationEvent,
  FilterElement,
  FuelMovement,
  FuelTank,
  FuelType,
  FuelingJob,
  FuelingRecord,
  QcResult,
  QcTest,
} from './types'

export interface FuelingState {
  jobs: FuelingJob[]
  qcTests: QcTest[]
  filters: FilterElement[]
  contamination: ContaminationEvent[]
  tanks: FuelTank[]
  movements: FuelMovement[]
  /** Fuel-log records produced by completed fuelings this session. */
  records: FuelingRecord[]
  loading: boolean
  error: string | null
  refresh: () => void
  /** Complete a fueling: close the job, log the record, draw down the farm. */
  completeJob: (jobId: string, record: FuelingRecord) => void
  /** Set one QC parameter's pass/fail result. */
  setQcParameter: (testId: string, paramId: string, result: QcResult) => void
  /** Finalize a QC test once every parameter is scored. */
  recordQcTest: (testId: string, performedBy: string) => void
  /** Reset a filter element's install date to now. */
  logFilterReplacement: (elementId: string) => void
  /** Generate an incident report for a contamination event. */
  reportContamination: (eventId: string) => void
  /** Raise a new contamination event (e.g. from a failed sump sample). */
  logContamination: (input: {
    source: string
    fuelType: FuelType
    description: string
  }) => void
}

let seq = 0

/**
 * Loads the Fueling module's data and exposes optimistic mutations. Unlike the
 * arrival/dispatch boards this loads once (no poll) so session mutations — a
 * completed fueling, a recorded QC test — aren't reverted by placeholder data;
 * writes will flow through `fuelingClient` once the backend exists.
 */
export function useFueling(): FuelingState {
  const [jobs, setJobs] = useState<FuelingJob[]>([])
  const [qcTests, setQcTests] = useState<QcTest[]>([])
  const [filters, setFilters] = useState<FilterElement[]>([])
  const [contamination, setContamination] = useState<ContaminationEvent[]>([])
  const [tanks, setTanks] = useState<FuelTank[]>([])
  const [movements, setMovements] = useState<FuelMovement[]>([])
  const [records, setRecords] = useState<FuelingRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const [
        nextJobs,
        nextQc,
        nextFilters,
        nextContamination,
        nextTanks,
        nextMovements,
      ] = await Promise.all([
        fetchFuelingJobs(),
        fetchQcTests(),
        fetchFilterElements(),
        fetchContaminationEvents(),
        fetchFuelTanks(),
        fetchFuelMovements(),
      ])
      setJobs(nextJobs)
      setQcTests(nextQc)
      setFilters(nextFilters)
      setContamination(nextContamination)
      setTanks(nextTanks)
      setMovements(nextMovements)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load fueling data')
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

  const completeJob = useCallback((jobId: string, record: FuelingRecord) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? { ...j, status: 'complete', completedAt: record.completedAt }
          : j,
      ),
    )
    setRecords((prev) => [record, ...prev])
    setMovements((prev) => [
      {
        id: `fm_${Date.now()}_${seq++}`,
        at: record.completedAt,
        type: 'uplift',
        fuelType: record.fuelType,
        gal: -record.dispensedGal,
        reference: `Job ${record.jobId} · ${record.tailNumber}`,
      },
      ...prev,
    ])
    // Draw the uplift from the matching fuel-farm tank (Prist rides on Jet-A).
    const tankFuel: FuelType = record.fuelType === '100LL' ? '100LL' : 'Jet-A'
    setTanks((prev) => {
      let drawn = false
      return prev.map((t) => {
        if (drawn || t.fuelType !== tankFuel) return t
        drawn = true
        return { ...t, currentGal: Math.max(0, t.currentGal - record.dispensedGal) }
      })
    })
  }, [])

  const setQcParameter = useCallback(
    (testId: string, paramId: string, result: QcResult) => {
      setQcTests((prev) =>
        prev.map((test) =>
          test.id === testId
            ? {
                ...test,
                parameters: test.parameters.map((p) =>
                  p.id === paramId ? { ...p, result } : p,
                ),
              }
            : test,
        ),
      )
    },
    [],
  )

  const recordQcTest = useCallback((testId: string, performedBy: string) => {
    setQcTests((prev) =>
      prev.map((test) => {
        if (test.id !== testId) return test
        if (test.parameters.some((p) => p.result === null)) return test
        const failed = test.parameters.some((p) => p.result === 'fail')
        return {
          ...test,
          status: failed ? 'failed' : 'passed',
          performedBy,
          date: new Date().toISOString(),
        }
      }),
    )
  }, [])

  const logFilterReplacement = useCallback((elementId: string) => {
    setFilters((prev) =>
      prev.map((el) =>
        el.id === elementId
          ? { ...el, installedAt: new Date().toISOString() }
          : el,
      ),
    )
  }, [])

  const reportContamination = useCallback((eventId: string) => {
    setContamination((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? {
              ...ev,
              status: 'reported',
              incidentReportId: `IR-${new Date().getFullYear()}-${String(
                Date.now(),
              ).slice(-5)}`,
            }
          : ev,
      ),
    )
  }, [])

  const logContamination = useCallback(
    (input: { source: string; fuelType: FuelType; description: string }) => {
      setContamination((prev) => [
        {
          id: `ce_${Date.now()}_${seq++}`,
          detectedAt: new Date().toISOString(),
          source: input.source,
          fuelType: input.fuelType,
          description: input.description,
          status: 'open',
          incidentReportId: null,
        },
        ...prev,
      ])
    },
    [],
  )

  return {
    jobs,
    qcTests,
    filters,
    contamination,
    tanks,
    movements,
    records,
    loading,
    error,
    refresh: load,
    completeJob,
    setQcParameter,
    recordQcTest,
    logFilterReplacement,
    reportContamination,
    logContamination,
  }
}
