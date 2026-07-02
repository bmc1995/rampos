import { useMemo, useState } from 'react'
import { useAuth } from '../auth/useAuth'
import { HandoffPanel } from '../components/ramp/HandoffPanel'
import { HangarBoard } from '../components/ramp/HangarBoard'
import { RampMap } from '../components/ramp/RampMap'
import { TowLog } from '../components/ramp/TowLog'
import { findClearanceConflicts, formatFeet } from '../ramp/format'
import { useRamp } from '../ramp/useRamp'

type Tab = 'map' | 'tows' | 'hangars' | 'handoff'

const TABS: { id: Tab; label: string }[] = [
  { id: 'map', label: 'Ramp Map' },
  { id: 'tows', label: 'Tow Log' },
  { id: 'hangars', label: 'Hangars' },
  { id: 'handoff', label: 'Shift Handoff' },
]

export function Ramp() {
  const { user, hasPermission } = useAuth()
  const canManage = hasPermission('ramp:manage')
  const userName = user ? user.name : 'Supervisor'

  const ramp = useRamp()
  const { positions, hangars, aircraft, gpuUnits, tows, loading, error, refresh } =
    ramp

  const [tab, setTab] = useState<Tab>('map')
  const [towScheduled, setTowScheduled] = useState<string | null>(null)

  const conflicts = useMemo(
    () => findClearanceConflicts(aircraft, positions),
    [aircraft, positions],
  )
  const openTows = tows.filter((t) => t.status !== 'complete').length

  function handleRequestTow(aircraftId: string, toPositionId: string) {
    const subject = aircraft.find((a) => a.id === aircraftId)
    ramp.createTow(aircraftId, toPositionId)
    if (subject) {
      setTowScheduled(
        `${subject.tailNumber} · ${subject.positionId} → ${toPositionId}`,
      )
    }
  }

  return (
    <div className="page ramp-page">
      <header className="page-head ramp-head">
        <div>
          <h1>Ramp</h1>
          <p className="muted">
            {aircraft.length} aircraft on field · {openTows} tow
            {openTows === 1 ? '' : 's'} open · {conflicts.length} clearance
            conflict{conflicts.length === 1 ? '' : 's'}
          </p>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={refresh}>
          Refresh
        </button>
      </header>

      {error && (
        <div className="banner banner-urgent" role="alert">
          {error}
        </div>
      )}

      {/* Wing-clearance alerts are intrusive by design — no dismiss. */}
      {conflicts.map((c) => (
        <div key={c.aircraft.id} className="banner banner-urgent" role="alert">
          ⚠ Wing clearance — {c.aircraft.tailNumber} ({c.aircraft.aircraftType},{' '}
          {formatFeet(c.aircraft.wingspanFt)}) exceeds stand {c.position.id}{' '}
          limit of {formatFeet(c.position.maxWingspanFt)}. Reposition required.
        </div>
      ))}

      {towScheduled && (
        <div className="banner banner-ok arrival-alert" role="status">
          <span>
            ✓ Tow scheduled — {towScheduled}. Assign a wingwalker in the Tow
            Log.
          </span>
          <button
            type="button"
            className="alert-dismiss"
            aria-label="Dismiss"
            onClick={() => setTowScheduled(null)}
          >
            ×
          </button>
        </div>
      )}

      <nav className="tabs" aria-label="Ramp sections">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`tab${tab === t.id ? ' active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {loading ? (
        <p className="muted">Loading ramp data…</p>
      ) : tab === 'map' ? (
        <RampMap
          positions={positions}
          aircraft={aircraft}
          gpuUnits={gpuUnits}
          canManage={canManage}
          onRequestTow={handleRequestTow}
        />
      ) : tab === 'tows' ? (
        <TowLog
          tows={tows}
          wingwalkers={ramp.wingwalkers}
          canManage={canManage}
          onAssignWingwalker={ramp.assignWingwalker}
          onToggleChecklistItem={ramp.toggleChecklistItem}
          onStartTow={ramp.startTow}
          onCompleteTow={ramp.completeTow}
        />
      ) : tab === 'hangars' ? (
        <HangarBoard hangars={hangars} positions={positions} aircraft={aircraft} />
      ) : (
        <HandoffPanel
          handoffs={ramp.handoffs}
          canManage={canManage}
          onGenerate={() => ramp.generateHandoff(userName)}
          onAcknowledge={(id) => ramp.acknowledgeHandoff(id, userName)}
        />
      )}
    </div>
  )
}
