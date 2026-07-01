import {
  formatClock,
  formatCountdown,
  minutesUntil,
  statusLabel,
  statusTone,
} from '../../arrivals/format'
import {
  isBlocked,
  type CustomerProfile as CustomerProfileData,
  type Flight,
} from '../../arrivals/types'
import { CustomerProfile } from './CustomerProfile'

interface FlightCardProps {
  flight: Flight
  /** Customer intelligence for this tail, if the tail is known. */
  customer?: CustomerProfileData
  /** Current time (epoch ms) driving the live countdown. */
  now: number
}

/** A single flight on the arrival board — inbound or outbound. */
export function FlightCard({ flight, customer, now }: FlightCardProps) {
  const {
    direction,
    tailNumber,
    aircraftType,
    originIcao,
    destinationIcao,
    status,
    estimatedTime,
    parkingPosition,
  } = flight

  const settled =
    status === 'landed' || status === 'off_blocks' || isBlocked(status)
  const mins = minutesUntil(estimatedTime, now)
  const urgent = !settled && mins <= 5
  const route =
    direction === 'inbound'
      ? `${originIcao ?? '—'} →`
      : `→ ${destinationIcao ?? '—'}`
  const countdownCaption =
    direction === 'inbound' ? 'ETA' : 'Block-off'

  return (
    <article className={`flight-card${urgent ? ' flight-card--urgent' : ''}`}>
      <div className="flight-main">
        <div className="flight-id">
          <span className="flight-tail">{tailNumber}</span>
          <span className="flight-type muted">{aircraftType}</span>
        </div>

        <div className="flight-meta">
          <span className="flight-route">{route}</span>
          {parkingPosition && (
            <span className="flight-pos">Stand {parkingPosition}</span>
          )}
          <span className={`pill pill-${statusTone(status)}`}>
            {statusLabel(status)}
          </span>
          <span className={`block-chip${isBlocked(status) ? ' is-on' : ''}`}>
            {isBlocked(status) ? 'On blocks' : 'Off blocks'}
          </span>
        </div>
      </div>

      <div className={`flight-eta${urgent ? ' is-urgent' : ''}`}>
        {settled ? (
          <>
            <span className="eta-value">{formatClock(estimatedTime)}</span>
            <span className="eta-caption">{statusLabel(status)}</span>
          </>
        ) : (
          <>
            <span className="eta-value">{formatCountdown(estimatedTime, now)}</span>
            <span className="eta-caption">
              {countdownCaption} {formatClock(estimatedTime)}
            </span>
          </>
        )}
      </div>

      <div className="flight-cust">
        {customer ? (
          <CustomerProfile profile={customer} />
        ) : (
          <span className="muted cust-none">No customer profile on file</span>
        )}
      </div>
    </article>
  )
}
