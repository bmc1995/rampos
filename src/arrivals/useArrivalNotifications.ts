import { useEffect, useRef } from 'react'
import { minutesUntil } from './format'
import { showBrowserNotification } from './notifications'
import { isBlocked, type Flight } from './types'

/** Minutes-out marks at which the crew is alerted, most→least distant. */
const THRESHOLDS = [15, 5] as const

export interface ArrivalAlert {
  /** Unique per fired alert: `${flightId}:${threshold}`. */
  id: string
  flightId: string
  tailNumber: string
  /** Which minutes-out threshold fired (15 or 5). */
  threshold: number
  message: string
  firedAt: number
}

/**
 * Watches inbound flights and fires a one-time alert as each crosses the 15-
 * and 5-minute-out marks. Each (flight, threshold) fires at most once. A flight
 * that first appears already inside a mark is treated as having just crossed the
 * most urgent one — so a plane seen at 4 minutes out alerts once ("5 min"), not
 * twice. Both an in-app banner (via `onAlert`) and a system notification fire.
 */
export function useArrivalNotifications(
  flights: Flight[],
  now: number,
  onAlert: (alert: ArrivalAlert) => void,
): void {
  const firedRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    for (const flight of flights) {
      if (flight.direction !== 'inbound') continue
      if (flight.status === 'landed' || isBlocked(flight.status)) continue

      const mins = minutesUntil(flight.estimatedTime, now)
      if (mins < 0) continue

      // Thresholds this flight now sits within but hasn't fired yet.
      const crossed = THRESHOLDS.filter(
        (t) => mins <= t && !firedRef.current.has(`${flight.id}:${t}`),
      )
      if (crossed.length === 0) continue

      // Mark them all fired, but only surface the most urgent (smallest) one so
      // a flight seen already-close doesn't stack multiple banners at once.
      for (const t of crossed) firedRef.current.add(`${flight.id}:${t}`)
      const threshold = Math.min(...crossed)

      const dest = flight.parkingPosition ? ` · stand ${flight.parkingPosition}` : ''
      const message = `${flight.tailNumber} (${flight.aircraftType}) ${threshold} min out${dest}`
      const alert: ArrivalAlert = {
        id: `${flight.id}:${threshold}`,
        flightId: flight.id,
        tailNumber: flight.tailNumber,
        threshold,
        message,
        firedAt: Date.now(),
      }

      onAlert(alert)
      showBrowserNotification(`Arrival in ${threshold} min`, message)
    }
  }, [flights, now, onAlert])
}
