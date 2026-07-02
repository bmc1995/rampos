import { formatGallons, jobStatusLabel, jobStatusTone } from '../../fueling/format'
import type { FuelingJob } from '../../fueling/types'

interface FuelingJobListProps {
  jobs: FuelingJob[]
  /** Open the guided workflow for a job. */
  onSelect: (jobId: string) => void
}

/** Fuel truck job queue — the entry point into the guided fueling workflow. */
export function FuelingJobList({ jobs, onSelect }: FuelingJobListProps) {
  if (jobs.length === 0) {
    return <p className="muted">No fueling jobs.</p>
  }

  return (
    <div className="fuel-job-list">
      {jobs.map((job) => {
        const complete = job.status === 'complete'
        return (
          <article key={job.id} className="fuel-job card">
            <div className="fuel-job-main">
              <div className="flight-id">
                <span className="flight-tail">{job.tailNumber}</span>
                <span className="muted">{job.aircraftType}</span>
              </div>
              <div className="fuel-job-meta">
                <span className="fuel-grade">{job.fuelType}</span>
                <span>{formatGallons(job.requestedGal)}</span>
                <span className="muted">Truck {job.truckId}</span>
                <span className="muted">Stand {job.parkingPosition}</span>
                <span className={`pill pill-${jobStatusTone(job.status)}`}>
                  {jobStatusLabel(job.status)}
                </span>
              </div>
            </div>
            <button
              type="button"
              className={complete ? 'btn btn-ghost btn-sm' : 'btn btn-primary btn-sm'}
              onClick={() => onSelect(job.id)}
            >
              {complete ? 'View' : 'Start fueling'}
            </button>
          </article>
        )
      })}
    </div>
  )
}
