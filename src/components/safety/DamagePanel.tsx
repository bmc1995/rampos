import { useState } from 'react'
import {
  formatDateTime,
  severityLabel,
  severityTone,
  zoneLabels,
} from '../../safety/format'
import type { DamageReport, NewDamageReport } from '../../safety/types'
import { AircraftDiagram } from './AircraftDiagram'
import { DamageReportForm } from './DamageReportForm'

interface DamagePanelProps {
  reports: DamageReport[]
  aircraftOptions: { tailNumber: string; aircraftType: string }[]
  onLogDamage: (report: NewDamageReport) => void
}

/**
 * Damage tab: document pre-existing damage on arrival, and browse the filed
 * reports with their aircraft-diagram location and GPS/time stamp.
 */
export function DamagePanel({
  reports,
  aircraftOptions,
  onLogDamage,
}: DamagePanelProps) {
  const [showForm, setShowForm] = useState(false)

  function handleSubmit(report: NewDamageReport) {
    onLogDamage(report)
    setShowForm(false)
  }

  return (
    <div className="damage-panel">
      {showForm ? (
        <DamageReportForm
          aircraftOptions={aircraftOptions}
          onSubmit={handleSubmit}
          onCancel={() => setShowForm(false)}
        />
      ) : (
        <div className="damage-panel-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowForm(true)}
          >
            Document damage
          </button>
        </div>
      )}

      {reports.length === 0 ? (
        <p className="muted">No damage reports on record.</p>
      ) : (
        <div className="damage-list">
          {reports.map((report) => (
            <article key={report.id} className="card damage-card">
              <div className="damage-card-diagram">
                <AircraftDiagram
                  selected={report.zones}
                  tone={severityTone(report.severity)}
                />
              </div>
              <div className="damage-card-body">
                <div className="damage-card-head">
                  <span className="flight-tail">{report.tailNumber}</span>
                  <span className="muted">{report.aircraftType}</span>
                  <span className={`pill pill-${severityTone(report.severity)}`}>
                    {severityLabel(report.severity)}
                  </span>
                </div>
                <p className="damage-zones-line">{zoneLabels(report.zones)}</p>
                <p className="muted damage-desc">{report.description}</p>
                <div className="damage-card-meta">
                  <span>📷 Photo on file</span>
                  <span>📍 {report.geo}</span>
                  <span>
                    {report.reportedBy} · {formatDateTime(report.reportedAt)}
                  </span>
                </div>
                <div className="damage-flags">
                  {report.flaggedToSupervisor && (
                    <span className="pill pill-muted">Supervisor flagged</span>
                  )}
                  {report.customerNotified && (
                    <span className="pill pill-muted">Customer notified</span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
