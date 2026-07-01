import { useState, type FormEvent } from 'react'
import { serviceLabel } from '../../dispatch/format'
import type {
  NewServiceRequest,
  RampZone,
  ServiceItem,
  ServiceType,
  TaskPriority,
} from '../../dispatch/types'

const SERVICE_TYPES: ServiceType[] = [
  'fuel',
  'oil',
  'lavatory',
  'water',
  'gpu',
  'deice',
  'baggage',
]
const ZONES: RampZone[] = ['north', 'south', 'hangar']
const PRIORITIES: TaskPriority[] = ['critical', 'high', 'normal', 'low']

interface NewRequestFormProps {
  /** Name recorded as the requester (the signed-in CSR). */
  requestedBy: string
  onCreate: (input: NewServiceRequest) => void
  onCancel: () => void
}

/** Front-desk form to raise a new service request → queued task card. */
export function NewRequestForm({ requestedBy, onCreate, onCancel }: NewRequestFormProps) {
  const [tailNumber, setTailNumber] = useState('')
  const [aircraftType, setAircraftType] = useState('')
  const [parkingPosition, setParkingPosition] = useState('')
  const [zone, setZone] = useState<RampZone>('north')
  const [priority, setPriority] = useState<TaskPriority>('normal')
  const [vip, setVip] = useState(false)
  const [selected, setSelected] = useState<Set<ServiceType>>(new Set())
  const [fuelDetail, setFuelDetail] = useState('')
  const [minutesToBlock, setMinutesToBlock] = useState(30)
  const [specialInstructions, setSpecialInstructions] = useState('')

  function toggleService(type: ServiceType) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(type)) next.delete(type)
      else next.add(type)
      return next
    })
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const services: ServiceItem[] = SERVICE_TYPES.filter((t) => selected.has(t)).map(
      (type) =>
        type === 'fuel' && fuelDetail.trim()
          ? { type, detail: fuelDetail.trim() }
          : { type },
    )
    onCreate({
      tailNumber: tailNumber.trim().toUpperCase(),
      aircraftType: aircraftType.trim() || 'Unknown type',
      parkingPosition: parkingPosition.trim().toUpperCase() || 'TBD',
      zone,
      services,
      specialInstructions: specialInstructions.trim() || undefined,
      vip,
      priority,
      minutesToBlock,
      requestedBy,
    })
  }

  return (
    <form className="card new-request" onSubmit={submit}>
      <h2>New service request</h2>

      <div className="nr-grid">
        <label className="field">
          Tail number
          <input
            value={tailNumber}
            onChange={(e) => setTailNumber(e.target.value)}
            placeholder="N123AB"
            required
          />
        </label>
        <label className="field">
          Aircraft type
          <input
            value={aircraftType}
            onChange={(e) => setAircraftType(e.target.value)}
            placeholder="Citation CJ3"
          />
        </label>
        <label className="field">
          Stand
          <input
            value={parkingPosition}
            onChange={(e) => setParkingPosition(e.target.value)}
            placeholder="A2"
          />
        </label>
        <label className="field">
          Zone
          <select value={zone} onChange={(e) => setZone(e.target.value as RampZone)}>
            {ZONES.map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Priority
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Minutes to block
          <input
            type="number"
            min={0}
            value={minutesToBlock}
            onChange={(e) => setMinutesToBlock(Number(e.target.value))}
          />
        </label>
      </div>

      <fieldset className="nr-services">
        <legend>Requested services</legend>
        <div className="nr-service-row">
          {SERVICE_TYPES.map((type) => (
            <label key={type} className="nr-check">
              <input
                type="checkbox"
                checked={selected.has(type)}
                onChange={() => toggleService(type)}
              />
              {serviceLabel(type)}
            </label>
          ))}
        </div>
        {selected.has('fuel') && (
          <input
            className="nr-fuel-detail"
            value={fuelDetail}
            onChange={(e) => setFuelDetail(e.target.value)}
            placeholder="Fuel detail — e.g. Jet-A · ~350 gal"
          />
        )}
      </fieldset>

      <label className="field">
        Special instructions
        <textarea
          value={specialInstructions}
          onChange={(e) => setSpecialInstructions(e.target.value)}
          rows={2}
          placeholder="VIP handling, catering, crew cars…"
        />
      </label>

      <label className="nr-check nr-vip">
        <input type="checkbox" checked={vip} onChange={(e) => setVip(e.target.checked)} />
        VIP flag
      </label>

      <div className="nr-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary btn-sm" disabled={!tailNumber.trim()}>
          Create request
        </button>
      </div>
    </form>
  )
}
