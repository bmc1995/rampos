import { useEffect, useRef } from 'react'
// Reuse the generic browser-notification wrapper from Module 1 — it is not
// arrivals-specific, just the app's single Notification API seam.
import { showBrowserNotification } from '../arrivals/notifications'
import { minutesSince } from './format'
import type { ServiceTask } from './types'

/** A task left unaccepted longer than this (minutes) escalates to the crew. */
export const ESCALATION_MINUTES = 6

export interface EscalationAlert {
  /** Unique per fired alert — one per task. */
  id: string
  taskId: string
  tailNumber: string
  message: string
  firedAt: number
}

/**
 * Watches queued tasks and fires a one-time escalation the moment one has sat
 * unaccepted past `ESCALATION_MINUTES`. Each task escalates at most once (until
 * accepted). Both an in-app banner (via `onEscalate`) and a system notification
 * fire — mirroring the arrival board's proximity alerts.
 */
export function useEscalations(
  tasks: ServiceTask[],
  now: number,
  onEscalate: (alert: EscalationAlert) => void,
): void {
  const firedRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    for (const task of tasks) {
      // Only queued (unaccepted) tasks escalate; clear the flag once accepted so
      // a task that slips back to queued can escalate again.
      if (task.status !== 'queued') {
        firedRef.current.delete(task.id)
        continue
      }
      if (firedRef.current.has(task.id)) continue

      const waiting = minutesSince(task.createdAt, now)
      if (waiting < ESCALATION_MINUTES) continue

      firedRef.current.add(task.id)
      const message = `${task.tailNumber} at stand ${task.parkingPosition} — unaccepted ${waiting} min`
      const alert: EscalationAlert = {
        id: task.id,
        taskId: task.id,
        tailNumber: task.tailNumber,
        message,
        firedAt: Date.now(),
      }

      onEscalate(alert)
      showBrowserNotification('Task escalation', message)
    }
  }, [tasks, now, onEscalate])
}
