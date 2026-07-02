import { useCallback, useEffect, useState } from 'react'
import {
  fetchDamageReports,
  fetchEquipmentInspections,
  fetchIncidents,
} from './safetyClient'
import { RAMP_GEO } from './mockData'
import type {
  DamageReport,
  EquipmentInspection,
  Incident,
  InspectionResult,
  NewDamageReport,
  NewIncident,
} from './types'

export interface SafetyState {
  damage: DamageReport[]
  incidents: Incident[]
  equipment: EquipmentInspection[]
  loading: boolean
  error: string | null
  refresh: () => void
  /** File a pre-existing damage report — stamps time/GPS and flags it out. */
  logDamage: (input: NewDamageReport, reportedBy: string) => void
  /** Report a near-miss / ground-damage incident (routes to manager review). */
  reportIncident: (input: NewIncident, reportedBy: string) => void
  /** Manager sign-off, closing an incident. */
  signOffIncident: (incidentId: string, reviewedBy: string) => void
  /** Set one equipment inspection item's pass/fail result. */
  setInspectionItem: (
    inspectionId: string,
    itemId: string,
    result: InspectionResult,
  ) => void
  /**
   * Record an inspection once every item is scored. Any failed item locks the
   * equipment out of service and raises a maintenance work order.
   */
  recordInspection: (inspectionId: string, inspectedBy: string) => void
  /** Release an out-of-service item; re-inspection is required afterward. */
  resolveWorkOrder: (inspectionId: string) => void
}

let seq = 0

function nextId(prefix: string): string {
  return `${prefix}_${Date.now()}_${seq++}`
}

/** `PREFIX-YYYY-NNNNN` reference, e.g. "WO-2026-04187". */
function referenceId(prefix: string): string {
  const n = String(Date.now()).slice(-5)
  return `${prefix}-${new Date().getFullYear()}-${n}`
}

/**
 * Loads the Safety module's data and exposes optimistic mutations. Like the
 * fueling and ramp modules this loads once (no poll) so session mutations — a
 * filed damage report, a signed-off incident — aren't reverted by placeholder
 * data; writes will flow through `safetyClient` once the backend exists.
 */
export function useSafety(): SafetyState {
  const [damage, setDamage] = useState<DamageReport[]>([])
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [equipment, setEquipment] = useState<EquipmentInspection[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const [nextDamage, nextIncidents, nextEquipment] = await Promise.all([
        fetchDamageReports(),
        fetchIncidents(),
        fetchEquipmentInspections(),
      ])
      setDamage(nextDamage)
      setIncidents(nextIncidents)
      setEquipment(nextEquipment)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load safety data')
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

  const logDamage = useCallback(
    (input: NewDamageReport, reportedBy: string) => {
      const report: DamageReport = {
        id: nextId('dmg'),
        tailNumber: input.tailNumber,
        aircraftType: input.aircraftType,
        zones: input.zones,
        severity: input.severity,
        description: input.description,
        photoCaptured: input.photoCaptured,
        reportedBy,
        reportedAt: new Date().toISOString(),
        geo: RAMP_GEO,
        flaggedToSupervisor: true,
        customerNotified: true,
      }
      setDamage((prev) => [report, ...prev])
    },
    [],
  )

  const reportIncident = useCallback(
    (input: NewIncident, reportedBy: string) => {
      const incident: Incident = {
        id: nextId('inc'),
        type: input.type,
        summary: input.summary,
        description: input.description,
        location: input.location,
        witnesses: input.witnesses,
        correctiveAction: input.correctiveAction,
        photoCaptured: input.photoCaptured,
        reportedBy,
        reportedAt: new Date().toISOString(),
        // Auto-routes to a manager the moment it's submitted.
        status: 'under_review',
        reviewedBy: null,
        reviewedAt: null,
      }
      setIncidents((prev) => [incident, ...prev])
    },
    [],
  )

  const signOffIncident = useCallback(
    (incidentId: string, reviewedBy: string) => {
      setIncidents((prev) =>
        prev.map((inc) =>
          inc.id === incidentId && inc.status === 'under_review'
            ? {
                ...inc,
                status: 'signed_off',
                reviewedBy,
                reviewedAt: new Date().toISOString(),
              }
            : inc,
        ),
      )
    },
    [],
  )

  const setInspectionItem = useCallback(
    (inspectionId: string, itemId: string, result: InspectionResult) => {
      setEquipment((prev) =>
        prev.map((insp) =>
          insp.id === inspectionId
            ? {
                ...insp,
                items: insp.items.map((item) =>
                  item.id === itemId ? { ...item, result } : item,
                ),
              }
            : insp,
        ),
      )
    },
    [],
  )

  const recordInspection = useCallback(
    (inspectionId: string, inspectedBy: string) => {
      setEquipment((prev) =>
        prev.map((insp) => {
          if (insp.id !== inspectionId) return insp
          if (insp.items.some((item) => item.result === null)) return insp
          const failed = insp.items.filter((item) => item.result === 'fail')
          const inspectedAt = new Date().toISOString()
          if (failed.length === 0) {
            return {
              ...insp,
              status: 'passed',
              inspectedBy,
              inspectedAt,
              deficiency: null,
              workOrderId: null,
            }
          }
          return {
            ...insp,
            status: 'out_of_service',
            inspectedBy,
            inspectedAt,
            deficiency: failed.map((item) => item.label).join('; '),
            workOrderId: referenceId('WO'),
          }
        }),
      )
    },
    [],
  )

  const resolveWorkOrder = useCallback((inspectionId: string) => {
    setEquipment((prev) =>
      prev.map((insp) =>
        insp.id === inspectionId && insp.status === 'out_of_service'
          ? {
              // Released from lockout; must be re-inspected before use.
              ...insp,
              status: 'pending',
              items: insp.items.map((item) => ({ ...item, result: null })),
              inspectedBy: null,
              inspectedAt: null,
              deficiency: null,
              workOrderId: null,
            }
          : insp,
      ),
    )
  }, [])

  return {
    damage,
    incidents,
    equipment,
    loading,
    error,
    refresh: load,
    logDamage,
    reportIncident,
    signOffIncident,
    setInspectionItem,
    recordInspection,
    resolveWorkOrder,
  }
}
