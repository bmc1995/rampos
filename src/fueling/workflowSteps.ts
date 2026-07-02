// The guided fueling procedure as data + a pure state machine.
//
// Safety-first design (plan §6.3): the workflow is step-by-step and
// non-skippable — a step can't be completed until its requirements are met, and
// only the current step advances. A failed sump sample halts fueling entirely.
// No React here; `FuelingWorkflow.tsx` drives this via `useReducer`.

import type { FuelingJob, FuelingRecord } from './types'

export type StepId =
  | 'pre_op'
  | 'approach'
  | 'sump'
  | 'quantity'
  | 'ticket'
  | 'release'
  | 'post_safety'

/** Determines which UI a step renders and how it is validated. */
export type StepKind = 'checklist' | 'sump' | 'quantity' | 'ticket' | 'release'

export interface ChecklistItem {
  id: string
  label: string
}

export interface FuelingStep {
  id: StepId
  /** 1-based position for display. */
  index: number
  title: string
  description: string
  kind: StepKind
  /** Present for `checklist` steps — every item must be checked to proceed. */
  items?: ChecklistItem[]
}

/** The fixed procedure, mirroring industry QC standards (plan §3.3). */
export const FUELING_STEPS: FuelingStep[] = [
  {
    id: 'pre_op',
    index: 1,
    title: 'Vehicle pre-operation inspection',
    description: 'Fuel truck walk-around before dispatch.',
    kind: 'checklist',
    items: [
      { id: 'tires_brakes', label: 'Tires, brakes & steering serviceable' },
      { id: 'no_leaks', label: 'No fuel or hydraulic leaks' },
      { id: 'bonding_reel', label: 'Bonding cable & clamp in good condition' },
      { id: 'deadman', label: 'Deadman control tested' },
      { id: 'extinguisher', label: 'Fire extinguisher charged & mounted' },
      { id: 'filter_dp', label: 'Filter differential pressure within limits' },
    ],
  },
  {
    id: 'approach',
    index: 2,
    title: 'Aircraft approach',
    description: 'Bonding verification and chock confirmation at the stand.',
    kind: 'checklist',
    items: [
      { id: 'chocks', label: 'Chocks confirmed in place' },
      { id: 'bond_aircraft', label: 'Bonding cable connected to aircraft' },
      { id: 'extinguisher_pos', label: 'Fire extinguisher positioned at point of use' },
      { id: 'no_pax_movement', label: 'No passenger boarding/deboarding during fueling' },
    ],
  },
  {
    id: 'sump',
    index: 3,
    title: 'Pre-fueling sump / dip sample',
    description: 'Draw a sump sample, photograph it, and record pass/fail.',
    kind: 'sump',
  },
  {
    id: 'quantity',
    index: 4,
    title: 'Fuel quantity',
    description: 'Confirm gallons requested and record gallons dispensed.',
    kind: 'quantity',
  },
  {
    id: 'ticket',
    index: 5,
    title: 'Meter ticket capture',
    description: 'Capture the fuel receipt / meter ticket (OCR).',
    kind: 'ticket',
  },
  {
    id: 'release',
    index: 6,
    title: 'Release',
    description: 'Obtain the release — electronic signature or NFC tap.',
    kind: 'release',
  },
  {
    id: 'post_safety',
    index: 7,
    title: 'Post-fueling safety',
    description: 'Secure the aircraft and truck before departing the stand.',
    kind: 'checklist',
    items: [
      { id: 'cap', label: 'Fuel cap secured' },
      { id: 'panels', label: 'Access panels closed' },
      { id: 'bond_removed', label: 'Bonding cable removed' },
      { id: 'hoses', label: 'Hoses & nozzles stowed' },
      { id: 'area_clear', label: 'Area clear — safe for engine start / tow' },
    ],
  },
]

export interface WorkflowState {
  /** 0-based index into `FUELING_STEPS`. */
  currentIndex: number
  /** Per-checklist-step: itemId → checked. */
  checklists: Record<string, Record<string, boolean>>
  sump: { photoCaptured: boolean; result: 'pass' | 'fail' | null }
  /** `dispensedGal` is the raw input string until the step is completed. */
  quantity: { requestedGal: number; dispensedGal: string }
  ticket: { captured: boolean }
  release: { method: 'signature' | 'nfc' | null; signedBy: string }
  /** stepId → ISO timestamp when that step was completed. */
  completedAt: Record<string, string>
  startedAt: string
  finishedAt: string | null
}

/** Seed workflow state for a job (checklists start unchecked). */
export function initialWorkflowState(job: FuelingJob): WorkflowState {
  const checklists: Record<string, Record<string, boolean>> = {}
  for (const step of FUELING_STEPS) {
    if (step.items) {
      checklists[step.id] = Object.fromEntries(step.items.map((i) => [i.id, false]))
    }
  }
  return {
    currentIndex: 0,
    checklists,
    sump: { photoCaptured: false, result: null },
    quantity: { requestedGal: job.requestedGal, dispensedGal: '' },
    ticket: { captured: false },
    release: { method: null, signedBy: '' },
    completedAt: {},
    startedAt: new Date().toISOString(),
    finishedAt: null,
  }
}

export type WorkflowAction =
  | { type: 'toggle_check'; stepId: StepId; itemId: string }
  | { type: 'capture_sump_photo' }
  | { type: 'set_sump_result'; result: 'pass' | 'fail' }
  | { type: 'set_dispensed'; value: string }
  | { type: 'capture_ticket' }
  | { type: 'sign_release'; method: 'signature' | 'nfc'; signedBy: string }
  | { type: 'complete_step'; stepId: StepId }

/** Whether a failed sump sample has halted this fueling. */
export function isSumpFailed(state: WorkflowState): boolean {
  return state.sump.result === 'fail'
}

/** Whether a step's requirements are met, so it may be completed/advanced. */
export function isStepComplete(state: WorkflowState, step: FuelingStep): boolean {
  switch (step.kind) {
    case 'checklist': {
      const checks = state.checklists[step.id] ?? {}
      return (step.items ?? []).every((i) => checks[i.id])
    }
    case 'sump':
      // A photographed PASS is required to proceed; a fail halts fueling.
      return state.sump.photoCaptured && state.sump.result === 'pass'
    case 'quantity': {
      const raw = state.quantity.dispensedGal.trim()
      const n = Number(raw)
      return raw !== '' && Number.isFinite(n) && n > 0
    }
    case 'ticket':
      return state.ticket.captured
    case 'release':
      if (state.release.method === 'nfc') return true
      if (state.release.method === 'signature') return state.release.signedBy.trim() !== ''
      return false
    default:
      return false
  }
}

export function workflowReducer(
  state: WorkflowState,
  action: WorkflowAction,
): WorkflowState {
  switch (action.type) {
    case 'toggle_check': {
      const step = state.checklists[action.stepId] ?? {}
      return {
        ...state,
        checklists: {
          ...state.checklists,
          [action.stepId]: { ...step, [action.itemId]: !step[action.itemId] },
        },
      }
    }
    case 'capture_sump_photo':
      return { ...state, sump: { ...state.sump, photoCaptured: true } }
    case 'set_sump_result':
      return { ...state, sump: { ...state.sump, result: action.result } }
    case 'set_dispensed':
      return { ...state, quantity: { ...state.quantity, dispensedGal: action.value } }
    case 'capture_ticket':
      return { ...state, ticket: { captured: true } }
    case 'sign_release':
      return {
        ...state,
        release: { method: action.method, signedBy: action.signedBy },
      }
    case 'complete_step': {
      const idx = FUELING_STEPS.findIndex((s) => s.id === action.stepId)
      const step = FUELING_STEPS[idx]
      // Non-skippable: only the current step advances, only when valid.
      if (!step || idx !== state.currentIndex || !isStepComplete(state, step)) {
        return state
      }
      const completedAt = {
        ...state.completedAt,
        [action.stepId]: new Date().toISOString(),
      }
      const isLast = idx === FUELING_STEPS.length - 1
      return {
        ...state,
        completedAt,
        currentIndex: isLast ? state.currentIndex : idx + 1,
        finishedAt: isLast ? new Date().toISOString() : state.finishedAt,
      }
    }
    default:
      return state
  }
}

/** Build the immutable fuel-log record once the workflow has finished. */
export function buildRecord(
  job: FuelingJob,
  state: WorkflowState,
): FuelingRecord | null {
  if (!state.finishedAt || state.sump.result === null || state.release.method === null) {
    return null
  }
  const releasedBy =
    state.release.method === 'nfc'
      ? state.release.signedBy || 'NFC crew badge'
      : state.release.signedBy
  return {
    jobId: job.id,
    tailNumber: job.tailNumber,
    fuelType: job.fuelType,
    requestedGal: state.quantity.requestedGal,
    dispensedGal: Number(state.quantity.dispensedGal) || 0,
    sumpResult: state.sump.result,
    releasedBy,
    releaseMethod: state.release.method,
    startedAt: state.startedAt,
    completedAt: state.finishedAt,
  }
}
