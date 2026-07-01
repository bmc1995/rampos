import { useCallback, useMemo, useState } from 'react'
import { FlightCard } from '../components/arrivals/FlightCard'
import { WeatherOverlay } from '../components/arrivals/WeatherOverlay'
import { useArrivals } from '../arrivals/useArrivals'
import { useNow } from '../arrivals/useNow'
import {
  useArrivalNotifications,
  type ArrivalAlert,
} from '../arrivals/useArrivalNotifications'
import {
  notificationPermission,
  requestNotificationPermission,
  type PermissionState,
} from '../arrivals/notifications'
import type { Flight } from '../arrivals/types'

/** Settled flights (parked or departed) sink below active ones on the board. */
function isSettled(flight: Flight): boolean {
  return (
    flight.status === 'landed' ||
    flight.status === 'on_blocks' ||
    flight.status === 'off_blocks'
  )
}

/** Soonest active flight first; settled flights last. */
function byBoardOrder(a: Flight, b: Flight): number {
  if (isSettled(a) !== isSettled(b)) return isSettled(a) ? 1 : -1
  return (
    new Date(a.estimatedTime).getTime() - new Date(b.estimatedTime).getTime()
  )
}

/** Keep the most recent handful of in-app alert banners. */
const MAX_VISIBLE_ALERTS = 4

export function ArrivalBoard() {
  const now = useNow()
  const { flights, customers, weather, loading, error, refresh } = useArrivals()
  const [alerts, setAlerts] = useState<ArrivalAlert[]>([])
  const [perm, setPerm] = useState<PermissionState>(() =>
    notificationPermission(),
  )

  const handleAlert = useCallback((alert: ArrivalAlert) => {
    setAlerts((prev) => [alert, ...prev].slice(0, MAX_VISIBLE_ALERTS))
  }, [])

  useArrivalNotifications(flights, now, handleAlert)

  const inbound = useMemo(
    () => flights.filter((f) => f.direction === 'inbound').sort(byBoardOrder),
    [flights],
  )
  const outbound = useMemo(
    () => flights.filter((f) => f.direction === 'outbound').sort(byBoardOrder),
    [flights],
  )

  const dismissAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id))
  }, [])

  async function enableAlerts() {
    setPerm(await requestNotificationPermission())
  }

  return (
    <div className="page arrivals-page">
      <header className="page-head arrivals-head">
        <div>
          <h1>Arrival Board</h1>
          <p className="muted">
            Live inbound &amp; outbound flights
            {weather ? ` · ${weather.stationIcao}` : ''}
          </p>
        </div>
        <div className="arrivals-actions">
          {perm === 'default' && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={enableAlerts}>
              Enable arrival alerts
            </button>
          )}
          {perm === 'denied' && (
            <span className="muted">Alerts blocked in browser settings</span>
          )}
          <button type="button" className="btn btn-ghost btn-sm" onClick={refresh}>
            Refresh
          </button>
        </div>
      </header>

      {error && (
        <div className="banner banner-urgent" role="alert">
          {error}
        </div>
      )}

      {weather && <WeatherOverlay weather={weather} />}

      {alerts.length > 0 && (
        <section className="alert-stack" aria-label="Arrival alerts">
          {alerts.map((alert) => (
            <div key={alert.id} className="banner banner-warn arrival-alert" role="status">
              <span>✈ {alert.message}</span>
              <button
                type="button"
                className="alert-dismiss"
                aria-label="Dismiss alert"
                onClick={() => dismissAlert(alert.id)}
              >
                ×
              </button>
            </div>
          ))}
        </section>
      )}

      {loading ? (
        <p className="muted">Loading arrival feed…</p>
      ) : (
        <div className="board-cols">
          <section className="board-col">
            <h2 className="board-col-head">
              Inbound <span className="board-count">{inbound.length}</span>
            </h2>
            <div className="flight-list">
              {inbound.length === 0 ? (
                <p className="muted">No inbound flights.</p>
              ) : (
                inbound.map((flight) => (
                  <FlightCard
                    key={flight.id}
                    flight={flight}
                    customer={customers.get(flight.tailNumber)}
                    now={now}
                  />
                ))
              )}
            </div>
          </section>

          <section className="board-col">
            <h2 className="board-col-head">
              Departures <span className="board-count">{outbound.length}</span>
            </h2>
            <div className="flight-list">
              {outbound.length === 0 ? (
                <p className="muted">No departures.</p>
              ) : (
                outbound.map((flight) => (
                  <FlightCard
                    key={flight.id}
                    flight={flight}
                    customer={customers.get(flight.tailNumber)}
                    now={now}
                  />
                ))
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
