import { useState } from 'react'
import { AIRCRAFT_ZONES } from '../../safety/aircraftZones'
import { severityTone } from '../../safety/format'
import type {
  AircraftZoneId,
  DamageSeverity,
  NewDamageReport,
} from '../../safety/types'
import { AircraftDiagram } from './AircraftDiagram'

interface DamageReportFormProps {
  /** Aircraft the picker offers. */
  aircraftOptions: { tailNumber: string; aircraftType: string }[]
  onSubmit: (report: NewDamageReport) => void
  onCancel: () => void
}

const SEVERITIES: DamageSeverity[] = ['minor', 'moderate', 'major']
const SEVERITY_LABELS: Record<DamageSeverity, string> = {
  minor: 'Minor',
  moderate: 'Moderate',
  major: 'Major',
}

/**
 * Structured pre-existing-damage form: aircraft, diagram zones, severity,
 * description, and a required photo. A report is auto-stamped with time and
 * GPS on file; the photo requirement is friction-intentional (plan §6.3).
 */
export function DamageReportForm({
  aircraftOptions,
  onSubmit,
  onCancel,
}: DamageReportFormProps) {
  const [tailNumber, setTailNumber] = useState('')
  const [zones, setZones] = useState<AircraftZoneId[]>([])
  const [severity, setSeverity] = useState<DamageSeverity>('minor')
  const [description, setDescription] = useState('')
  const [photoCaptured, setPhotoCaptured] = useState(false)

  function toggleZone(zone: AircraftZoneId) {
    setZones((prev) =>
      prev.includes(zone) ? prev.filter((z) => z !== zone) : [...prev, zone],
    )
  }

  const selectedAircraft = aircraftOptions.find((a) => a.tailNumber === tailNumber)
  const canSubmit =
    selectedAircraft !== undefined &&
    zones.length > 0 &&
    description.trim() !== '' &&
    photoCaptured

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit || !selectedAircraft) return
    onSubmit({
      tailNumber: selectedAircraft.tailNumber,
      aircraftType: selectedAircraft.aircraftType,
      zones,
      severity,
      description: description.trim(),
      photoCaptured,
    })
  }

  return (
    <form className="card damage-form" onSubmit={handleSubmit}>
      <div className="damage-form-head">
        <h2>Document pre-existing damage</h2>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel}>
          Cancel
        </button>
      </div>
      <p className="muted">
        Photograph existing damage before any work begins. Filed reports are
        time- and GPS-stamped and flagged to the supervisor and customer.
      </p>

      <div className="damage-form-grid">
        <div className="damage-form-fields">
          <label className="field">
            <span>Aircraft</span>
            <select
              value={tailNumber}
              onChange={(e) => setTailNumber(e.target.value)}
            >
              <option value="" disabled>
                Select tail…
              </option>
              {aircraftOptions.map((a) => (
                <option key={a.tailNumber} value={a.tailNumber}>
                  {a.tailNumber} · {a.aircraftType}
                </option>
              ))}
            </select>
          </label>

          <fieldset className="damage-zones">
            <legend>Location (tap the diagram or a zone)</legend>
            <div className="zone-chips">
              {AIRCRAFT_ZONES.map((zone) => (
                <button
                  key={zone.id}
                  type="button"
                  className={`svc-chip zone-chip${
                    zones.includes(zone.id) ? ' selected' : ''
                  }`}
                  aria-pressed={zones.includes(zone.id)}
                  onClick={() => toggleZone(zone.id)}
                >
                  {zone.label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="damage-severity">
            <legend>Severity</legend>
            <div className="wf-choices" role="group" aria-label="Severity">
              {SEVERITIES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`choice choice-${severityTone(s)}${
                    severity === s ? ' selected' : ''
                  }`}
                  onClick={() => setSeverity(s)}
                >
                  {SEVERITY_LABELS[s]}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="field">
            <span>Description</span>
            <textarea
              rows={3}
              value={description}
              placeholder="What and where — e.g. 2-inch scratch on right winglet leading edge"
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>

          {photoCaptured ? (
            <div className="wf-capture-done">📷 Damage photo captured</div>
          ) : (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setPhotoCaptured(true)}
            >
              Capture damage photo
            </button>
          )}
        </div>

        <div className="damage-form-diagram">
          <AircraftDiagram
            selected={zones}
            onToggleZone={toggleZone}
            tone={severityTone(severity)}
          />
          <span className="muted damage-diagram-caption">Top view · nose up</span>
        </div>
      </div>

      <div className="nr-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={!canSubmit}>
          File damage report
        </button>
      </div>
      {!photoCaptured && (
        <p className="muted damage-photo-hint">
          A photo is required before a report can be filed.
        </p>
      )}
    </form>
  )
}
