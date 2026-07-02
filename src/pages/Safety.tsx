import { useState } from 'react'
import { useAuth } from '../auth/useAuth'
import { DamagePanel } from '../components/safety/DamagePanel'
import { EquipmentPanel } from '../components/safety/EquipmentPanel'
import { IncidentPanel } from '../components/safety/IncidentPanel'
import { MOCK_AIRCRAFT_OPTIONS } from '../safety/mockData'
import { useSafety } from '../safety/useSafety'

type Tab = 'damage' | 'incidents' | 'equipment'

const TABS: { id: Tab; label: string }[] = [
  { id: 'damage', label: 'Damage' },
  { id: 'incidents', label: 'Incidents' },
  { id: 'equipment', label: 'Equipment' },
]

export function Safety() {
  const { user, hasPermission } = useAuth()
  const canManage = hasPermission('safety:manage')
  const userName = user ? user.name : 'Line technician'

  const safety = useSafety()
  const { damage, incidents, equipment, loading, error, refresh } = safety

  const [tab, setTab] = useState<Tab>('damage')

  const openIncidents = incidents.filter((i) => i.status === 'under_review').length
  const oosCount = equipment.filter((e) => e.status === 'out_of_service').length

  return (
    <div className="page safety-page">
      <header className="page-head safety-head">
        <div>
          <h1>Safety</h1>
          <p className="muted">
            {damage.length} damage report{damage.length === 1 ? '' : 's'} ·{' '}
            {openIncidents} incident{openIncidents === 1 ? '' : 's'} under review
            · {oosCount} out of service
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

      <nav className="tabs" aria-label="Safety sections">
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
        <p className="muted">Loading safety data…</p>
      ) : tab === 'damage' ? (
        <DamagePanel
          reports={damage}
          aircraftOptions={MOCK_AIRCRAFT_OPTIONS}
          onLogDamage={(report) => safety.logDamage(report, userName)}
        />
      ) : tab === 'incidents' ? (
        <IncidentPanel
          incidents={incidents}
          canManage={canManage}
          onReport={(incident) => safety.reportIncident(incident, userName)}
          onSignOff={(id) => safety.signOffIncident(id, userName)}
        />
      ) : (
        <EquipmentPanel
          inspections={equipment}
          canManage={canManage}
          onSetItem={safety.setInspectionItem}
          onRecord={(id) => safety.recordInspection(id, userName)}
          onResolveWorkOrder={safety.resolveWorkOrder}
        />
      )}
    </div>
  )
}
