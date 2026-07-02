import { formatClock, formatDate } from '../../ramp/format'
import type { HandoffReport } from '../../ramp/types'

interface HandoffPanelProps {
  handoffs: HandoffReport[]
  /** Whether the user holds ramp:manage (generate / acknowledge handoffs). */
  canManage: boolean
  onGenerate: () => void
  onAcknowledge: (handoffId: string) => void
}

/**
 * Shift handoff snapshots: an auto-generated ramp state report at shift end,
 * so the incoming crew sees the identical picture the outgoing crew had. The
 * receiving supervisor acknowledges the report to close the handoff.
 */
export function HandoffPanel({
  handoffs,
  canManage,
  onGenerate,
  onAcknowledge,
}: HandoffPanelProps) {
  return (
    <div className="handoff-list">
      <section className="card">
        <h2>Shift handoff snapshot</h2>
        <p className="muted">
          Captures every position, overnight aircraft, pending service, and
          open tow so ramp state survives the crew change.
        </p>
        {canManage ? (
          <div className="handoff-actions">
            <button type="button" className="btn btn-primary" onClick={onGenerate}>
              Generate snapshot
            </button>
          </div>
        ) : (
          <p className="muted">
            Supervisors generate the snapshot at shift end.
          </p>
        )}
      </section>

      {handoffs.length === 0 ? (
        <p className="muted">No handoff snapshots yet this shift.</p>
      ) : (
        handoffs.map((report) => {
          const overnightCount = report.aircraft.filter((a) => a.overnight).length
          return (
            <section key={report.id} className="card">
              <div className="handoff-head">
                <h2>
                  {formatDate(report.generatedAt)} {formatClock(report.generatedAt)}
                </h2>
                <span className="muted">by {report.generatedBy}</span>
                {report.acknowledgedBy ? (
                  <span className="pill pill-ok">
                    Acknowledged · {report.acknowledgedBy}
                  </span>
                ) : (
                  <span className="pill pill-warn">Awaiting acknowledgment</span>
                )}
              </div>

              <dl className="wf-summary-grid handoff-stats">
                <div>
                  <dt>Aircraft on field</dt>
                  <dd>{report.aircraft.length}</dd>
                </div>
                <div>
                  <dt>Remain overnight</dt>
                  <dd>{overnightCount}</dd>
                </div>
                <div>
                  <dt>Open tows</dt>
                  <dd>{report.openTows.length}</dd>
                </div>
                <div>
                  <dt>Clearance conflicts</dt>
                  <dd>{report.conflicts.length}</dd>
                </div>
              </dl>

              <table className="data-table">
                <thead>
                  <tr>
                    <th>Tail</th>
                    <th>Type</th>
                    <th>Position</th>
                    <th>RON</th>
                    <th>Pending services</th>
                  </tr>
                </thead>
                <tbody>
                  {report.aircraft.map((line) => (
                    <tr key={line.tailNumber}>
                      <td>
                        <strong>{line.tailNumber}</strong>
                      </td>
                      <td className="muted">{line.aircraftType}</td>
                      <td>{line.positionId}</td>
                      <td>{line.overnight ? 'Yes' : '—'}</td>
                      <td className="muted">
                        {line.pendingServices.length > 0
                          ? line.pendingServices.join(', ')
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {report.openTows.length > 0 && (
                <>
                  <h3 className="handoff-sub">Open tows</h3>
                  <ul className="handoff-lines">
                    {report.openTows.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </>
              )}

              {report.conflicts.length > 0 && (
                <>
                  <h3 className="handoff-sub">Wing-clearance conflicts</h3>
                  <ul className="handoff-lines handoff-lines--urgent">
                    {report.conflicts.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </>
              )}

              {canManage && !report.acknowledgedBy && (
                <div className="handoff-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onAcknowledge(report.id)}
                  >
                    Acknowledge handoff
                  </button>
                </div>
              )}
            </section>
          )
        })
      )}
    </div>
  )
}
