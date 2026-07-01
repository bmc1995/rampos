import { useState } from 'react'
// Generic time formatters are shared with Module 1.
import { formatClock, formatCountdown } from '../../arrivals/format'
import {
  formatElapsed,
  priorityLabel,
  priorityTone,
  serviceLabel,
  statusLabel,
  statusTone,
  zoneLabel,
} from '../../dispatch/format'
import type { CrewMember, ServiceTask } from '../../dispatch/types'

interface TaskCardProps {
  task: ServiceTask
  /** Crew keyed by id, to resolve the assignee name. */
  crewById: Map<string, CrewMember>
  /** On-shift crew offered in the manual-assignment picker. */
  assignableCrew: CrewMember[]
  /** Current time (epoch ms) driving live countdowns/elapsed timers. */
  now: number
  /** Whether the viewer can assign/dispatch (supervisor+); LSTs act on tasks only. */
  canManage: boolean
  onAssign: (taskId: string, crewId: string) => void
  onAutoAssign: (taskId: string) => void
  onAccept: (taskId: string) => void
  onStart: (taskId: string) => void
  onComplete: (taskId: string) => void
}

/** A single dispatchable task card — the crew's unit of work. */
export function TaskCard({
  task,
  crewById,
  assignableCrew,
  now,
  canManage,
  onAssign,
  onAutoAssign,
  onAccept,
  onStart,
  onComplete,
}: TaskCardProps) {
  const {
    id,
    tailNumber,
    aircraftType,
    parkingPosition,
    zone,
    services,
    specialInstructions,
    vip,
    priority,
    status,
    assignedCrewId,
    blockTime,
    requestedBy,
    createdAt,
    completedAt,
  } = task

  const [picked, setPicked] = useState('')

  const assignee = assignedCrewId ? crewById.get(assignedCrewId)?.name : null
  const complete = status === 'complete'

  function assign() {
    if (picked) onAssign(id, picked)
  }

  return (
    <article className={`task-card task-card--${priorityTone(priority)}`}>
      <div className="task-top">
        <div className="task-id">
          <span className="task-tail">{tailNumber}</span>
          <span className="task-type muted">{aircraftType}</span>
          {vip && <span className="tier tier-vip">VIP</span>}
        </div>
        <span className={`pill pill-${priorityTone(priority)}`}>
          {priorityLabel(priority)}
        </span>
      </div>

      <div className="task-meta">
        <span className="task-pos">Stand {parkingPosition}</span>
        <span className="muted">{zoneLabel(zone)}</span>
        <span className={`pill pill-${statusTone(status)}`}>
          {statusLabel(status)}
        </span>
        <span className="task-block">
          {complete ? (
            <>Blocked {formatClock(blockTime)}</>
          ) : (
            <>
              <strong>{formatCountdown(blockTime, now)}</strong> to block
            </>
          )}
        </span>
      </div>

      <ul className="svc-list">
        {services.map((svc) => (
          <li key={svc.type} className="svc-chip">
            <strong>{serviceLabel(svc.type)}</strong>
            {svc.detail && <span className="svc-detail"> {svc.detail}</span>}
          </li>
        ))}
      </ul>

      {specialInstructions && (
        <p className="task-instructions">⚠ {specialInstructions}</p>
      )}

      <div className="task-foot">
        <div className="task-assignee">
          {assignee ? (
            <span>
              <span className="muted">Assigned</span> {assignee}
            </span>
          ) : (
            <span className="muted">Unassigned</span>
          )}
          {status === 'queued' && (
            <span className="muted task-waiting">
              · waiting {formatElapsed(createdAt, now)}
            </span>
          )}
          {complete && completedAt && (
            <span className="muted task-waiting">
              · done in {formatElapsed(createdAt, new Date(completedAt).getTime())}
            </span>
          )}
          <span className="muted task-reqby">· {requestedBy}</span>
        </div>

        <div className="task-actions">
          {status === 'queued' && canManage && (
            <>
              <select
                className="crew-select"
                aria-label="Assign to crew"
                value={picked}
                onChange={(e) => setPicked(e.target.value)}
              >
                <option value="">Assign to…</option>
                {assignableCrew.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={assign}
                disabled={!picked}
              >
                Assign
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onAutoAssign(id)}
              >
                Auto
              </button>
            </>
          )}
          {status === 'queued' && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => onAccept(id)}>
              Accept
            </button>
          )}
          {status === 'accepted' && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => onStart(id)}>
              Start
            </button>
          )}
          {status === 'in_progress' && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => onComplete(id)}>
              Complete
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
