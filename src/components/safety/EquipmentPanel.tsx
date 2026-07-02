import {
  equipmentKindLabel,
  formatDateTime,
  inspectionStatusLabel,
  inspectionStatusTone,
} from '../../safety/format'
import {
  isInspectionScored,
  type EquipmentInspection,
  type InspectionResult,
} from '../../safety/types'

interface EquipmentPanelProps {
  inspections: EquipmentInspection[]
  /** Whether the user holds safety:manage (releases out-of-service lockouts). */
  canManage: boolean
  onSetItem: (
    inspectionId: string,
    itemId: string,
    result: InspectionResult,
  ) => void
  onRecord: (inspectionId: string) => void
  onResolveWorkOrder: (inspectionId: string) => void
}

/**
 * Equipment tab: pre-shift inspections for fuel trucks, GPUs, tugs, and
 * towbars. A failed item locks the equipment out of service and raises a
 * maintenance work order; a supervisor releases the lockout, which requires a
 * fresh inspection before the equipment returns to use.
 */
export function EquipmentPanel({
  inspections,
  canManage,
  onSetItem,
  onRecord,
  onResolveWorkOrder,
}: EquipmentPanelProps) {
  return (
    <div className="equipment-panel">
      {inspections.map((insp) => {
        const editable = insp.status === 'pending'
        const scored = isInspectionScored(insp)
        return (
          <section
            key={insp.id}
            className={`card equip-card equip-card--${inspectionStatusTone(
              insp.status,
            )}`}
          >
            <div className="equip-head">
              <div className="equip-id">
                <span className="equip-label">{insp.equipmentLabel}</span>
                <span className="muted">{equipmentKindLabel(insp.kind)}</span>
              </div>
              <span className={`pill pill-${inspectionStatusTone(insp.status)}`}>
                {inspectionStatusLabel(insp.status)}
              </span>
            </div>

            {insp.status === 'out_of_service' && (
              <div className="banner banner-urgent" role="alert">
                🔒 Out of service — {insp.deficiency} Work order{' '}
                {insp.workOrderId} raised. Do not use until released.
              </div>
            )}

            {insp.inspectedBy && insp.inspectedAt && (
              <p className="muted">
                Last inspected by {insp.inspectedBy} ·{' '}
                {formatDateTime(insp.inspectedAt)}
              </p>
            )}

            <ul className="qc-params">
              {insp.items.map((item) => (
                <li key={item.id} className="qc-param">
                  <div className="qc-param-info">
                    <span>{item.label}</span>
                  </div>
                  {editable ? (
                    <div className="wf-choices" role="group" aria-label={item.label}>
                      <button
                        type="button"
                        className={`choice choice-ok${
                          item.result === 'pass' ? ' selected' : ''
                        }`}
                        onClick={() => onSetItem(insp.id, item.id, 'pass')}
                      >
                        Pass
                      </button>
                      <button
                        type="button"
                        className={`choice choice-urgent${
                          item.result === 'fail' ? ' selected' : ''
                        }`}
                        onClick={() => onSetItem(insp.id, item.id, 'fail')}
                      >
                        Fail
                      </button>
                    </div>
                  ) : (
                    <span
                      className={`pill pill-${
                        item.result === 'fail'
                          ? 'urgent'
                          : item.result === 'pass'
                            ? 'ok'
                            : 'muted'
                      }`}
                    >
                      {item.result ? item.result.toUpperCase() : '—'}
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
                  disabled={!scored}
                  onClick={() => onRecord(insp.id)}
                >
                  Record inspection
                </button>
                {!scored && (
                  <span className="muted">Score every item to record.</span>
                )}
              </div>
            )}

            {canManage && insp.status === 'out_of_service' && (
              <div className="qc-test-actions">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => onResolveWorkOrder(insp.id)}
                >
                  Release &amp; require re-inspection
                </button>
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}
