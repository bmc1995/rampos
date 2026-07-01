import { useCallback, useMemo, useState } from 'react'
import { useAuth } from '../auth/useAuth'
import { useNow } from '../arrivals/useNow'
import {
  notificationPermission,
  requestNotificationPermission,
  type PermissionState,
} from '../arrivals/notifications'
import { TaskCard } from '../components/dispatch/TaskCard'
import { NewRequestForm } from '../components/dispatch/NewRequestForm'
import { useDispatch } from '../dispatch/useDispatch'
import { useEscalations, type EscalationAlert } from '../dispatch/useEscalations'
import { activeTaskCount, byQueueOrder } from '../dispatch/queue'
import type { ServiceTask } from '../dispatch/types'

/** Keep the most recent handful of in-app escalation banners. */
const MAX_VISIBLE_ALERTS = 4

/** Newest-completed first for the Done column. */
function byCompletedDesc(a: ServiceTask, b: ServiceTask): number {
  return (
    new Date(b.completedAt ?? 0).getTime() - new Date(a.completedAt ?? 0).getTime()
  )
}

export function TaskDispatch() {
  const now = useNow()
  const { user, hasPermission } = useAuth()
  const canManage = hasPermission('dispatch:manage')

  const {
    tasks,
    crew,
    crewById,
    loading,
    error,
    refresh,
    assignTask,
    autoAssignTask,
    acceptTask,
    startTask,
    completeTask,
    createRequest,
  } = useDispatch()

  const [alerts, setAlerts] = useState<EscalationAlert[]>([])
  const [perm, setPerm] = useState<PermissionState>(() => notificationPermission())
  const [showForm, setShowForm] = useState(false)

  const handleEscalate = useCallback((alert: EscalationAlert) => {
    setAlerts((prev) => [alert, ...prev.filter((a) => a.id !== alert.id)].slice(0, MAX_VISIBLE_ALERTS))
  }, [])

  useEscalations(tasks, now, handleEscalate)

  const queued = useMemo(
    () => tasks.filter((t) => t.status === 'queued').sort(byQueueOrder),
    [tasks],
  )
  const active = useMemo(
    () =>
      tasks
        .filter((t) => t.status === 'accepted' || t.status === 'in_progress')
        .sort(byQueueOrder),
    [tasks],
  )
  const done = useMemo(
    () => tasks.filter((t) => t.status === 'complete').sort(byCompletedDesc),
    [tasks],
  )
  const onShiftCrew = useMemo(() => crew.filter((c) => c.onShift), [crew])

  const dismissAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id))
  }, [])

  async function enableAlerts() {
    setPerm(await requestNotificationPermission())
  }

  const cardProps = {
    crewById,
    assignableCrew: onShiftCrew,
    now,
    canManage,
    onAssign: assignTask,
    onAutoAssign: autoAssignTask,
    onAccept: acceptTask,
    onStart: startTask,
    onComplete: completeTask,
  }

  return (
    <div className="page dispatch-page">
      <header className="page-head dispatch-head">
        <div>
          <h1>Task Dispatch</h1>
          <p className="muted">
            {queued.length} queued · {active.length} active · {onShiftCrew.length} crew on shift
          </p>
        </div>
        <div className="dispatch-actions">
          {perm === 'default' && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={enableAlerts}>
              Enable escalation alerts
            </button>
          )}
          {perm === 'denied' && (
            <span className="muted">Alerts blocked in browser settings</span>
          )}
          {canManage && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setShowForm((v) => !v)}
            >
              {showForm ? 'Close' : 'New request'}
            </button>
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

      {showForm && canManage && (
        <NewRequestForm
          requestedBy={user ? `CSR — ${user.name}` : 'Front desk'}
          onCreate={(input) => {
            createRequest(input)
            setShowForm(false)
          }}
          onCancel={() => setShowForm(false)}
        />
      )}

      {alerts.length > 0 && (
        <section className="alert-stack" aria-label="Task escalations">
          {alerts.map((alert) => (
            <div key={alert.id} className="banner banner-urgent arrival-alert" role="alert">
              <span>⏱ Escalation — {alert.message}</span>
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

      {onShiftCrew.length > 0 && (
        <section className="crew-strip" aria-label="Crew on shift">
          {onShiftCrew.map((c) => (
            <div key={c.id} className="crew-chip">
              <span className="crew-name">{c.name}</span>
              <span className="crew-load">{activeTaskCount(c.id, tasks)} active</span>
            </div>
          ))}
        </section>
      )}

      {loading ? (
        <p className="muted">Loading dispatch feed…</p>
      ) : (
        <div className="dispatch-cols">
          <section className="dispatch-col">
            <h2 className="board-col-head">
              Queue <span className="board-count">{queued.length}</span>
            </h2>
            <div className="task-list">
              {queued.length === 0 ? (
                <p className="muted">Queue is clear.</p>
              ) : (
                queued.map((task) => <TaskCard key={task.id} task={task} {...cardProps} />)
              )}
            </div>
          </section>

          <section className="dispatch-col">
            <h2 className="board-col-head">
              Active <span className="board-count">{active.length}</span>
            </h2>
            <div className="task-list">
              {active.length === 0 ? (
                <p className="muted">Nothing in progress.</p>
              ) : (
                active.map((task) => <TaskCard key={task.id} task={task} {...cardProps} />)
              )}
            </div>
          </section>

          <section className="dispatch-col">
            <h2 className="board-col-head">
              Completed <span className="board-count">{done.length}</span>
            </h2>
            <div className="task-list">
              {done.length === 0 ? (
                <p className="muted">No completed tasks yet.</p>
              ) : (
                done.map((task) => <TaskCard key={task.id} task={task} {...cardProps} />)
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
