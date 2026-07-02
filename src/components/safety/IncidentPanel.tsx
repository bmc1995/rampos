import { useState } from 'react'
import {
  buildIncidentExport,
  formatDateTime,
  incidentStatusLabel,
  incidentStatusTone,
  incidentTypeLabel,
} from '../../safety/format'
import type {
  Incident,
  IncidentType,
  NewIncident,
} from '../../safety/types'

interface IncidentPanelProps {
  incidents: Incident[]
  /** Whether the user holds safety:manage (sign-off authority). */
  canManage: boolean
  onReport: (incident: NewIncident) => void
  onSignOff: (incidentId: string) => void
}

/** Trigger a browser download of the export text as a .txt file. */
function downloadReport(incident: Incident) {
  const blob = new Blob([buildIncidentExport(incident)], {
    type: 'text/plain;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `incident-${incident.id}.txt`
  a.click()
  URL.revokeObjectURL(url)
}

/**
 * Incidents tab: report near-miss / ground-damage events, browse the log
 * (photo evidence, witnesses, corrective action), export insurance-ready
 * reports, and — for supervisors — sign off on incidents under review.
 */
export function IncidentPanel({
  incidents,
  canManage,
  onReport,
  onSignOff,
}: IncidentPanelProps) {
  const [showForm, setShowForm] = useState(false)

  function handleReport(incident: NewIncident) {
    onReport(incident)
    setShowForm(false)
  }

  return (
    <div className="incident-panel">
      {showForm ? (
        <IncidentForm onSubmit={handleReport} onCancel={() => setShowForm(false)} />
      ) : (
        <div className="damage-panel-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowForm(true)}
          >
            Report incident
          </button>
        </div>
      )}

      {incidents.length === 0 ? (
        <p className="muted">No incidents reported.</p>
      ) : (
        <div className="incident-list">
          {incidents.map((incident) => (
            <article
              key={incident.id}
              className={`task-card task-card--${incidentStatusTone(
                incident.status,
              )}`}
            >
              <div className="task-top">
                <div className="task-id">
                  <span className="task-tail">{incident.summary}</span>
                  <p className="muted task-type">
                    {incidentTypeLabel(incident.type)} · {incident.location}
                  </p>
                </div>
                <span className={`pill pill-${incidentStatusTone(incident.status)}`}>
                  {incidentStatusLabel(incident.status)}
                </span>
              </div>

              <p className="muted">{incident.description}</p>

              <dl className="incident-fields">
                <div>
                  <dt>Corrective action</dt>
                  <dd>{incident.correctiveAction || '—'}</dd>
                </div>
                <div>
                  <dt>Witnesses</dt>
                  <dd>
                    {incident.witnesses.length > 0
                      ? incident.witnesses.join(', ')
                      : 'None'}
                  </dd>
                </div>
              </dl>

              <div className="task-foot">
                <span className="task-assignee">
                  {incident.photoCaptured && <span>📷 Photo on file · </span>}
                  {incident.reportedBy} · {formatDateTime(incident.reportedAt)}
                  {incident.reviewedBy && (
                    <>
                      {' '}
                      · Signed off by {incident.reviewedBy}
                      {incident.reviewedAt &&
                        ` (${formatDateTime(incident.reviewedAt)})`}
                    </>
                  )}
                </span>
                <div className="task-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => downloadReport(incident)}
                  >
                    Export report
                  </button>
                  {canManage && incident.status === 'under_review' && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onSignOff(incident.id)}
                    >
                      Sign off
                    </button>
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

const INCIDENT_TYPES: IncidentType[] = ['near_miss', 'ground_damage']

/** New-incident form; local to the panel — the only place it's used. */
function IncidentForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (incident: NewIncident) => void
  onCancel: () => void
}) {
  const [type, setType] = useState<IncidentType>('near_miss')
  const [summary, setSummary] = useState('')
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')
  const [witnesses, setWitnesses] = useState('')
  const [correctiveAction, setCorrectiveAction] = useState('')
  const [photoCaptured, setPhotoCaptured] = useState(false)

  const canSubmit =
    summary.trim() !== '' && description.trim() !== '' && location.trim() !== ''

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    onSubmit({
      type,
      summary: summary.trim(),
      description: description.trim(),
      location: location.trim(),
      witnesses: witnesses
        .split(',')
        .map((w) => w.trim())
        .filter(Boolean),
      correctiveAction: correctiveAction.trim(),
      photoCaptured,
    })
  }

  return (
    <form className="card new-request" onSubmit={handleSubmit}>
      <div className="damage-form-head">
        <h2>Report incident</h2>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel}>
          Cancel
        </button>
      </div>
      <p className="muted">
        Near-miss and ground-damage events route to a manager for review and
        sign-off.
      </p>

      <fieldset className="damage-severity">
        <legend>Type</legend>
        <div className="wf-choices" role="group" aria-label="Incident type">
          {INCIDENT_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              className={`choice${type === t ? ' selected' : ''}`}
              onClick={() => setType(t)}
            >
              {incidentTypeLabel(t)}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="nr-grid">
        <label className="field">
          <span>Summary</span>
          <input
            type="text"
            value={summary}
            placeholder="One-line summary"
            onChange={(e) => setSummary(e.target.value)}
          />
        </label>
        <label className="field">
          <span>Location</span>
          <input
            type="text"
            value={location}
            placeholder="Stand / area, e.g. Stand F4"
            onChange={(e) => setLocation(e.target.value)}
          />
        </label>
      </div>

      <label className="field">
        <span>Description</span>
        <textarea
          rows={3}
          value={description}
          placeholder="What happened"
          onChange={(e) => setDescription(e.target.value)}
        />
      </label>

      <label className="field">
        <span>Witnesses (comma-separated)</span>
        <input
          type="text"
          value={witnesses}
          placeholder="e.g. Rico Alvarez, Sam Whitfield"
          onChange={(e) => setWitnesses(e.target.value)}
        />
      </label>

      <label className="field">
        <span>Corrective action</span>
        <textarea
          rows={2}
          value={correctiveAction}
          placeholder="Immediate and follow-up actions"
          onChange={(e) => setCorrectiveAction(e.target.value)}
        />
      </label>

      {photoCaptured ? (
        <div className="wf-capture-done">📷 Photo evidence captured</div>
      ) : (
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setPhotoCaptured(true)}
        >
          Capture photo evidence
        </button>
      )}

      <div className="nr-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={!canSubmit}>
          Submit incident
        </button>
      </div>
    </form>
  )
}
