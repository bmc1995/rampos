import {
  formatClock,
  towStatusLabel,
  towStatusTone,
} from '../../ramp/format'
import { canStartTow, type TowJob, type TowStatus } from '../../ramp/types'

interface TowLogProps {
  tows: TowJob[]
  /** On-shift crew who can be assigned as wingwalkers. */
  wingwalkers: string[]
  /** Whether the user holds ramp:manage (assigns wingwalkers). */
  canManage: boolean
  onAssignWingwalker: (towId: string, wingwalker: string) => void
  onToggleChecklistItem: (towId: string, itemId: string) => void
  onStartTow: (towId: string) => void
  onCompleteTow: (towId: string) => void
}

const STATUS_ORDER: Record<TowStatus, number> = {
  in_progress: 0,
  scheduled: 1,
  complete: 2,
}

/**
 * Digital tow log: aircraft-specific checklists, wingwalker assignment, and
 * start/finish timestamps with route documentation. LSTs work the checklist
 * and run the tow; assigning the wingwalker is a supervisor action.
 */
export function TowLog({
  tows,
  wingwalkers,
  canManage,
  onAssignWingwalker,
  onToggleChecklistItem,
  onStartTow,
  onCompleteTow,
}: TowLogProps) {
  if (tows.length === 0) {
    return <p className="muted">No tows logged.</p>
  }

  const ordered = [...tows].sort(
    (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status],
  )

  return (
    <div className="tow-list">
      {ordered.map((tow) => {
        const editable = tow.status === 'scheduled'
        return (
          <article
            key={tow.id}
            className={`task-card task-card--${towStatusTone(tow.status)}`}
          >
            <div className="task-top">
              <div className="task-id">
                <span className="task-tail">{tow.tailNumber}</span>
                <p className="muted task-type">{tow.aircraftType}</p>
              </div>
              <span className={`pill pill-${towStatusTone(tow.status)}`}>
                {towStatusLabel(tow.status)}
              </span>
            </div>

            <div className="task-meta">
              <span className="task-pos">
                {tow.fromPositionId} → {tow.toPositionId}
              </span>
              <span className="tow-route">Route: {tow.route}</span>
            </div>

            {tow.status !== 'complete' && (
              <ul className="wf-checklist">
                {tow.checklist.map((item) => (
                  <li key={item.id}>
                    <label className="wf-check">
                      <input
                        type="checkbox"
                        checked={item.done}
                        disabled={!editable}
                        onChange={() => onToggleChecklistItem(tow.id, item.id)}
                      />
                      {item.label}
                    </label>
                  </li>
                ))}
              </ul>
            )}

            <div className="task-foot">
              <span className="task-assignee">
                Wingwalker:{' '}
                {editable && canManage ? (
                  <select
                    className="crew-select"
                    value={tow.wingwalker ?? ''}
                    onChange={(e) => onAssignWingwalker(tow.id, e.target.value)}
                  >
                    <option value="" disabled>
                      Assign…
                    </option>
                    {wingwalkers.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <strong>{tow.wingwalker ?? 'Unassigned'}</strong>
                )}
              </span>

              <span className="tow-times muted">
                Created {formatClock(tow.createdAt)}
                {tow.startedAt && <> · Started {formatClock(tow.startedAt)}</>}
                {tow.completedAt && (
                  <> · Finished {formatClock(tow.completedAt)}</>
                )}
              </span>

              <div className="task-actions">
                {tow.status === 'scheduled' && (
                  <>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={!canStartTow(tow)}
                      onClick={() => onStartTow(tow.id)}
                    >
                      Start tow
                    </button>
                    {!canStartTow(tow) && (
                      <span className="muted task-waiting">
                        Needs a wingwalker + completed checklist.
                      </span>
                    )}
                  </>
                )}
                {tow.status === 'in_progress' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onCompleteTow(tow.id)}
                  >
                    Complete tow
                  </button>
                )}
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )
}
