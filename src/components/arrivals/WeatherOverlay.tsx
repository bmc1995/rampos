import { categoryTone, compassPoint, formatClock } from '../../arrivals/format'
import type { Weather } from '../../arrivals/types'

/**
 * Field weather strip for the arrival board: flight category, wind (with a
 * direction arrow), visibility/temp, and intrusive banners for precipitation
 * and de-ice holds.
 */
export function WeatherOverlay({ weather }: { weather: Weather }) {
  const {
    stationIcao,
    observedAt,
    windDirDeg,
    windSpeedKt,
    gustKt,
    visibilitySm,
    tempC,
    category,
    summary,
    precipitationAlert,
    deiceHold,
  } = weather

  return (
    <section className="wx card" aria-label={`Weather at ${stationIcao}`}>
      <div className="wx-main">
        <div className="wx-station">
          <span className="wx-icao">{stationIcao}</span>
          <span className={`pill pill-${categoryTone(category)}`}>{category}</span>
          <span className="muted wx-obs">Obs {formatClock(observedAt)}</span>
        </div>

        <div className="wx-metrics">
          <div className="wx-wind" title="Wind direction and speed">
            <span
              className="wx-arrow"
              style={{ transform: `rotate(${windDirDeg + 180}deg)` }}
              aria-hidden="true"
            >
              ↑
            </span>
            <span>
              {windDirDeg}° {compassPoint(windDirDeg)} · {windSpeedKt} kt
              {gustKt ? ` G${gustKt}` : ''}
            </span>
          </div>
          <div className="wx-metric">
            <span className="wx-metric-label">Vis</span> {visibilitySm} sm
          </div>
          <div className="wx-metric">
            <span className="wx-metric-label">Temp</span> {tempC}°C
          </div>
        </div>

        <p className="muted wx-summary">{summary}</p>
      </div>

      {(precipitationAlert || deiceHold) && (
        <div className="wx-alerts">
          {precipitationAlert && (
            <div className="banner banner-warn" role="status">
              🌧 {precipitationAlert}
            </div>
          )}
          {deiceHold && (
            <div className="banner banner-urgent" role="status">
              ❄ De-ice hold in effect — coordinate departures with anti-ice
            </div>
          )}
        </div>
      )}
    </section>
  )
}
