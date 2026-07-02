import { useState } from 'react'
import {
  filterDaysRemaining,
  filterTone,
  formatDate,
  qcStatusLabel,
  qcStatusTone,
} from '../../fueling/format'
import type {
  ContaminationEvent,
  FilterElement,
  QcResult,
  QcTest,
} from '../../fueling/types'

interface QcPanelProps {
  qcTests: QcTest[]
  filters: FilterElement[]
  contamination: ContaminationEvent[]
  /** Whether the user holds fueling:manage (supervisor actions). */
  canManage: boolean
  onSetQcParameter: (testId: string, paramId: string, result: QcResult) => void
  onRecordQcTest: (testId: string) => void
  onLogFilterReplacement: (elementId: string) => void
  onReportContamination: (eventId: string) => void
}

/** Quality-control tab: daily tests, filter life, and contamination events. */
export function QcPanel({
  qcTests,
  filters,
  contamination,
  canManage,
  onSetQcParameter,
  onRecordQcTest,
  onLogFilterReplacement,
  onReportContamination,
}: QcPanelProps) {
  // Mount-time snapshot — filter "days remaining" doesn't need a live tick.
  const [now] = useState(() => Date.now())

  return (
    <div className="qc-panel">
      <section className="card">
        <h2>Daily QC tests</h2>
        <p className="muted">Per API RP 1581 / NATA standards.</p>
        <div className="qc-tests">
          {qcTests.map((test) => {
            const allScored = test.parameters.every((p) => p.result !== null)
            const editable = canManage && test.status === 'pending'
            return (
              <div key={test.id} className="qc-test">
                <div className="qc-test-head">
                  <span className="qc-test-truck">
                    {test.truckId} · {test.fuelType}
                  </span>
                  <span className={`pill pill-${qcStatusTone(test.status)}`}>
                    {qcStatusLabel(test.status)}
                  </span>
                  <span className="muted">{formatDate(test.date)}</span>
                  {test.performedBy && (
                    <span className="muted">· {test.performedBy}</span>
                  )}
                </div>
                <ul className="qc-params">
                  {test.parameters.map((param) => (
                    <li key={param.id} className="qc-param">
                      <div className="qc-param-info">
                        <span>{param.label}</span>
                        <span className="muted">{param.spec}</span>
                      </div>
                      {editable ? (
                        <div className="wf-choices" role="group" aria-label={param.label}>
                          <button
                            type="button"
                            className={`choice choice-ok${param.result === 'pass' ? ' selected' : ''}`}
                            onClick={() => onSetQcParameter(test.id, param.id, 'pass')}
                          >
                            Pass
                          </button>
                          <button
                            type="button"
                            className={`choice choice-urgent${param.result === 'fail' ? ' selected' : ''}`}
                            onClick={() => onSetQcParameter(test.id, param.id, 'fail')}
                          >
                            Fail
                          </button>
                        </div>
                      ) : (
                        <span
                          className={`pill pill-${
                            param.result === 'fail'
                              ? 'urgent'
                              : param.result === 'pass'
                                ? 'ok'
                                : 'muted'
                          }`}
                        >
                          {param.result ? param.result.toUpperCase() : '—'}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
                {editable && (
                  <div className="qc-test-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={!allScored}
                      onClick={() => onRecordQcTest(test.id)}
                    >
                      Record test
                    </button>
                    {!allScored && (
                      <span className="muted">Score every parameter to record.</span>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>

      <section className="card">
        <h2>Filter / monitor tracking</h2>
        <p className="muted">Element life with replacement reminders.</p>
        <table className="data-table">
          <thead>
            <tr>
              <th>Location</th>
              <th>Fuel</th>
              <th>Installed</th>
              <th>Status</th>
              {canManage && <th aria-label="Actions" />}
            </tr>
          </thead>
          <tbody>
            {filters.map((el) => {
              const days = filterDaysRemaining(el, now)
              const tone = filterTone(days)
              const label =
                days < 0
                  ? `Overdue ${Math.abs(days)}d`
                  : days === 0
                    ? 'Due today'
                    : `${days}d left`
              return (
                <tr key={el.id}>
                  <td>{el.location}</td>
                  <td>{el.fuelType}</td>
                  <td className="muted">{formatDate(el.installedAt)}</td>
                  <td>
                    <span className={`pill pill-${tone}`}>{label}</span>
                  </td>
                  {canManage && (
                    <td className="row-actions">
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onLogFilterReplacement(el.id)}
                      >
                        Log replacement
                      </button>
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>

      <section className="card">
        <h2>Contamination events</h2>
        <p className="muted">Failed samples auto-generate an incident report.</p>
        {contamination.length === 0 ? (
          <p className="muted">No contamination events on record.</p>
        ) : (
          <ul className="contam-list">
            {contamination.map((ev) => (
              <li key={ev.id} className="contam-item">
                <div className="contam-info">
                  <div className="contam-head">
                    <span className="contam-source">{ev.source}</span>
                    <span className="fuel-grade">{ev.fuelType}</span>
                    <span
                      className={`pill pill-${ev.status === 'open' ? 'urgent' : 'muted'}`}
                    >
                      {ev.status === 'open' ? 'Open' : 'Reported'}
                    </span>
                    <span className="muted">{formatDate(ev.detectedAt)}</span>
                  </div>
                  <p className="muted contam-desc">{ev.description}</p>
                  {ev.incidentReportId && (
                    <p className="muted">Incident report: {ev.incidentReportId}</p>
                  )}
                </div>
                {canManage && ev.status === 'open' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onReportContamination(ev.id)}
                  >
                    Generate incident report
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
