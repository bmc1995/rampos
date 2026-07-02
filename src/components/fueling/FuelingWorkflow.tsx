import { useReducer } from 'react'
import { formatGallons } from '../../fueling/format'
import type { FuelType, FuelingJob, FuelingRecord } from '../../fueling/types'
import {
  buildRecord,
  FUELING_STEPS,
  initialWorkflowState,
  isStepComplete,
  isSumpFailed,
  workflowReducer,
  type FuelingStep,
  type WorkflowAction,
  type WorkflowState,
} from '../../fueling/workflowSteps'

interface FuelingWorkflowProps {
  job: FuelingJob
  /** Called with the fuel-log record once the crew files the completed fueling. */
  onComplete: (record: FuelingRecord) => void
  /** Return to the job list without completing. */
  onExit: () => void
  /** Raise a contamination event (used on a failed sump sample). */
  onLogContamination: (input: {
    source: string
    fuelType: FuelType
    description: string
  }) => void
}

type Dispatch = React.Dispatch<WorkflowAction>

function clockTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

/** Guided, non-skippable fueling procedure for a single job (plan §3.3). */
export function FuelingWorkflow({
  job,
  onComplete,
  onExit,
  onLogContamination,
}: FuelingWorkflowProps) {
  const [state, dispatch] = useReducer(
    workflowReducer,
    job,
    initialWorkflowState,
  )

  const finished = state.finishedAt !== null
  const currentStep = FUELING_STEPS[state.currentIndex]
  const record = finished ? buildRecord(job, state) : null

  return (
    <section className="wf card">
      <header className="wf-head">
        <div>
          <div className="wf-title">
            <span className="flight-tail">{job.tailNumber}</span>
            <span className="muted">{job.aircraftType}</span>
          </div>
          <p className="muted">
            {job.fuelType} · {formatGallons(job.requestedGal)} requested · Truck{' '}
            {job.truckId} · Stand {job.parkingPosition}
          </p>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onExit}>
          Back to jobs
        </button>
      </header>

      <ol className="wf-rail" aria-label="Fueling steps">
        {FUELING_STEPS.map((step, idx) => {
          const done = state.completedAt[step.id] != null
          const active = !finished && idx === state.currentIndex
          const cls = done ? 'done' : active ? 'active' : 'locked'
          return (
            <li key={step.id} className={`wf-chip ${cls}`}>
              <span className="wf-chip-num">{done ? '✓' : step.index}</span>
              <span className="wf-chip-label">{step.title}</span>
            </li>
          )
        })}
      </ol>

      {finished && record ? (
        <FuelingSummary job={job} state={state} record={record} onComplete={onComplete} />
      ) : (
        <StepBody
          step={currentStep}
          state={state}
          dispatch={dispatch}
          job={job}
          onLogContamination={onLogContamination}
        />
      )}
    </section>
  )
}

// ---------- Current-step body ----------

interface StepBodyProps {
  step: FuelingStep
  state: WorkflowState
  dispatch: Dispatch
  job: FuelingJob
  onLogContamination: FuelingWorkflowProps['onLogContamination']
}

function StepBody({ step, state, dispatch, job, onLogContamination }: StepBodyProps) {
  const isLast = step.index === FUELING_STEPS.length
  const canComplete = isStepComplete(state, step)

  return (
    <div className="wf-body">
      <div className="wf-step-head">
        <span className="wf-step-index">Step {step.index} of {FUELING_STEPS.length}</span>
        <h2>{step.title}</h2>
        <p className="muted">{step.description}</p>
      </div>

      {step.kind === 'checklist' && <ChecklistBody step={step} state={state} dispatch={dispatch} />}
      {step.kind === 'sump' && (
        <SumpBody
          state={state}
          dispatch={dispatch}
          job={job}
          onLogContamination={onLogContamination}
        />
      )}
      {step.kind === 'quantity' && <QuantityBody state={state} dispatch={dispatch} />}
      {step.kind === 'ticket' && <TicketBody state={state} dispatch={dispatch} />}
      {step.kind === 'release' && <ReleaseBody state={state} dispatch={dispatch} />}

      <div className="wf-actions">
        <button
          type="button"
          className="btn btn-primary"
          disabled={!canComplete}
          onClick={() => dispatch({ type: 'complete_step', stepId: step.id })}
        >
          {isLast ? 'Complete fueling' : 'Complete step'}
        </button>
        {!canComplete && (
          <span className="muted wf-hint">Complete every item above to continue.</span>
        )}
      </div>
    </div>
  )
}

function ChecklistBody({
  step,
  state,
  dispatch,
}: {
  step: FuelingStep
  state: WorkflowState
  dispatch: Dispatch
}) {
  const checks = state.checklists[step.id] ?? {}
  return (
    <ul className="wf-checklist">
      {(step.items ?? []).map((item) => (
        <li key={item.id}>
          <label className="wf-check">
            <input
              type="checkbox"
              checked={!!checks[item.id]}
              onChange={() =>
                dispatch({ type: 'toggle_check', stepId: step.id, itemId: item.id })
              }
            />
            <span>{item.label}</span>
          </label>
        </li>
      ))}
    </ul>
  )
}

function SumpBody({
  state,
  dispatch,
  job,
  onLogContamination,
}: {
  state: WorkflowState
  dispatch: Dispatch
  job: FuelingJob
  onLogContamination: FuelingWorkflowProps['onLogContamination']
}) {
  const { photoCaptured, result } = state.sump
  const failed = isSumpFailed(state)
  return (
    <div className="wf-sump">
      {photoCaptured ? (
        <div className="wf-capture-done">📷 Sump photo captured</div>
      ) : (
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => dispatch({ type: 'capture_sump_photo' })}
        >
          Capture sump photo
        </button>
      )}

      <div className="wf-choices" role="group" aria-label="Sump sample result">
        <button
          type="button"
          className={`choice choice-ok${result === 'pass' ? ' selected' : ''}`}
          disabled={!photoCaptured}
          onClick={() => dispatch({ type: 'set_sump_result', result: 'pass' })}
        >
          Pass — clear &amp; bright
        </button>
        <button
          type="button"
          className={`choice choice-urgent${result === 'fail' ? ' selected' : ''}`}
          disabled={!photoCaptured}
          onClick={() => dispatch({ type: 'set_sump_result', result: 'fail' })}
        >
          Fail — water / particulate
        </button>
      </div>

      {!photoCaptured && (
        <p className="muted">Capture the sample photo before recording a result.</p>
      )}

      {failed && (
        <div className="banner banner-urgent wf-halt" role="alert">
          <span>
            ❌ Fueling halted — contaminated sample. Do not fuel. Take the truck out of
            service and log a contamination event.
          </span>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() =>
              onLogContamination({
                source: job.truckId,
                fuelType: job.fuelType,
                description: `Failed pre-fueling sump on ${job.tailNumber} (stand ${job.parkingPosition}) — free water / particulate.`,
              })
            }
          >
            Log contamination event
          </button>
        </div>
      )}
    </div>
  )
}

function QuantityBody({
  state,
  dispatch,
}: {
  state: WorkflowState
  dispatch: Dispatch
}) {
  const { requestedGal, dispensedGal } = state.quantity
  const dispensed = Number(dispensedGal)
  const variance =
    dispensedGal.trim() !== '' && Number.isFinite(dispensed)
      ? dispensed - requestedGal
      : null
  return (
    <div className="wf-quantity">
      <div className="wf-qty-row">
        <span className="wf-qty-label">Requested</span>
        <span className="wf-qty-value">{formatGallons(requestedGal)}</span>
      </div>
      <label className="field">
        <span>Dispensed (gal)</span>
        <input
          type="number"
          min="0"
          inputMode="decimal"
          value={dispensedGal}
          placeholder="e.g. 1200"
          onChange={(e) => dispatch({ type: 'set_dispensed', value: e.target.value })}
        />
      </label>
      {variance !== null && (
        <p className="muted">
          Variance {variance >= 0 ? '+' : ''}
          {formatGallons(variance)} vs. requested
        </p>
      )}
    </div>
  )
}

function TicketBody({
  state,
  dispatch,
}: {
  state: WorkflowState
  dispatch: Dispatch
}) {
  return state.ticket.captured ? (
    <div className="wf-capture-done">🧾 Meter ticket captured (OCR)</div>
  ) : (
    <button
      type="button"
      className="btn btn-ghost"
      onClick={() => dispatch({ type: 'capture_ticket' })}
    >
      Capture meter ticket
    </button>
  )
}

function ReleaseBody({
  state,
  dispatch,
}: {
  state: WorkflowState
  dispatch: Dispatch
}) {
  const { method, signedBy } = state.release
  return (
    <div className="wf-release">
      <div className="wf-choices" role="group" aria-label="Release method">
        <button
          type="button"
          className={`choice${method === 'signature' ? ' selected' : ''}`}
          onClick={() => dispatch({ type: 'sign_release', method: 'signature', signedBy })}
        >
          Electronic signature
        </button>
        <button
          type="button"
          className={`choice${method === 'nfc' ? ' selected' : ''}`}
          onClick={() =>
            dispatch({ type: 'sign_release', method: 'nfc', signedBy: 'NFC · crew #4471' })
          }
        >
          NFC tap
        </button>
      </div>

      {method === 'signature' && (
        <label className="field">
          <span>Signed by</span>
          <input
            type="text"
            value={signedBy}
            placeholder="Print / sign name"
            onChange={(e) =>
              dispatch({ type: 'sign_release', method: 'signature', signedBy: e.target.value })
            }
          />
        </label>
      )}
      {method === 'nfc' && <div className="wf-capture-done">🔖 {signedBy}</div>}
    </div>
  )
}

// ---------- Completion summary (the fuel-log record) ----------

function FuelingSummary({
  job,
  state,
  record,
  onComplete,
}: {
  job: FuelingJob
  state: WorkflowState
  record: FuelingRecord
  onComplete: (record: FuelingRecord) => void
}) {
  return (
    <div className="wf-summary">
      <div className="banner banner-ok wf-done-banner" role="status">
        ✓ Fueling complete — review and file the fuel log.
      </div>

      <dl className="wf-summary-grid">
        <div>
          <dt>Aircraft</dt>
          <dd>{record.tailNumber} · {job.aircraftType}</dd>
        </div>
        <div>
          <dt>Fuel</dt>
          <dd>{record.fuelType}</dd>
        </div>
        <div>
          <dt>Dispensed</dt>
          <dd>
            {formatGallons(record.dispensedGal)}{' '}
            <span className="muted">({formatGallons(record.requestedGal)} requested)</span>
          </dd>
        </div>
        <div>
          <dt>Sump</dt>
          <dd>{record.sumpResult === 'pass' ? 'Pass' : 'Fail'}</dd>
        </div>
        <div>
          <dt>Released by</dt>
          <dd>{record.releasedBy} ({record.releaseMethod})</dd>
        </div>
        <div>
          <dt>Completed</dt>
          <dd>{clockTime(record.completedAt)}</dd>
        </div>
      </dl>

      <ol className="wf-timeline">
        {FUELING_STEPS.map((step) => {
          const ts = state.completedAt[step.id]
          return (
            <li key={step.id}>
              <span className="wf-tl-check">✓</span>
              <span className="wf-tl-label">{step.title}</span>
              <span className="wf-tl-time muted">{ts ? clockTime(ts) : ''}</span>
            </li>
          )
        })}
      </ol>

      <div className="wf-actions">
        <button type="button" className="btn btn-primary" onClick={() => onComplete(record)}>
          File fuel log &amp; finish
        </button>
      </div>
    </div>
  )
}
