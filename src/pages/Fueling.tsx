import { useMemo, useState } from 'react'
import { useAuth } from '../auth/useAuth'
import { FuelingJobList } from '../components/fueling/FuelingJobList'
import { FuelingWorkflow } from '../components/fueling/FuelingWorkflow'
import { QcPanel } from '../components/fueling/QcPanel'
import { InventoryPanel } from '../components/fueling/InventoryPanel'
import { useFueling } from '../fueling/useFueling'
import { formatGallons } from '../fueling/format'
import { isTankLow, type FuelingRecord } from '../fueling/types'

type Tab = 'fueling' | 'qc' | 'inventory'

const TABS: { id: Tab; label: string }[] = [
  { id: 'fueling', label: 'Fueling' },
  { id: 'qc', label: 'Quality Control' },
  { id: 'inventory', label: 'Inventory' },
]

export function Fueling() {
  const { user, hasPermission } = useAuth()
  const canManage = hasPermission('fueling:manage')
  const performedBy = user ? user.name : 'Supervisor'

  const fueling = useFueling()
  const {
    jobs,
    qcTests,
    filters,
    contamination,
    tanks,
    movements,
    loading,
    error,
    refresh,
  } = fueling

  const [tab, setTab] = useState<Tab>('fueling')
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null)
  const [filed, setFiled] = useState<FuelingRecord | null>(null)

  const selectedJob = useMemo(
    () => jobs.find((j) => j.id === selectedJobId) ?? null,
    [jobs, selectedJobId],
  )

  const queuedCount = jobs.filter((j) => j.status !== 'complete').length
  const pendingQc = qcTests.filter((t) => t.status === 'pending').length
  const lowTankCount = tanks.filter(isTankLow).length

  function handleComplete(record: FuelingRecord) {
    fueling.completeJob(record.jobId, record)
    setSelectedJobId(null)
    setFiled(record)
  }

  // The guided workflow takes over the page while a job is selected.
  if (selectedJob) {
    return (
      <div className="page fueling-page">
        <FuelingWorkflow
          job={selectedJob}
          onComplete={handleComplete}
          onExit={() => setSelectedJobId(null)}
          onLogContamination={fueling.logContamination}
        />
      </div>
    )
  }

  return (
    <div className="page fueling-page">
      <header className="page-head fueling-head">
        <div>
          <h1>Fueling</h1>
          <p className="muted">
            {queuedCount} job{queuedCount === 1 ? '' : 's'} open · {pendingQc} QC pending ·{' '}
            {lowTankCount} tank{lowTankCount === 1 ? '' : 's'} low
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

      {filed && (
        <div className="banner banner-ok arrival-alert" role="status">
          <span>
            ✓ Fuel log filed — {filed.tailNumber} · {formatGallons(filed.dispensedGal)}{' '}
            {filed.fuelType}
          </span>
          <button
            type="button"
            className="alert-dismiss"
            aria-label="Dismiss"
            onClick={() => setFiled(null)}
          >
            ×
          </button>
        </div>
      )}

      <nav className="tabs" aria-label="Fueling sections">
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
        <p className="muted">Loading fueling data…</p>
      ) : tab === 'fueling' ? (
        <FuelingJobList jobs={jobs} onSelect={setSelectedJobId} />
      ) : tab === 'qc' ? (
        <QcPanel
          qcTests={qcTests}
          filters={filters}
          contamination={contamination}
          canManage={canManage}
          onSetQcParameter={fueling.setQcParameter}
          onRecordQcTest={(testId) => fueling.recordQcTest(testId, performedBy)}
          onLogFilterReplacement={fueling.logFilterReplacement}
          onReportContamination={fueling.reportContamination}
        />
      ) : (
        <InventoryPanel tanks={tanks} movements={movements} />
      )}
    </div>
  )
}
