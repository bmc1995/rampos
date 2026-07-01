// Pure dispatch logic — queue ordering and auto-assignment. No React, no I/O.

import { isActive, type CrewMember, type ServiceTask, type TaskPriority } from './types'

/** Lower rank sorts first — critical/VIP jets jump ahead of parked transients. */
const PRIORITY_RANK: Record<TaskPriority, number> = {
  critical: 0,
  high: 1,
  normal: 2,
  low: 3,
}

/**
 * Priority queue order: higher priority first, then soonest block time. VIP
 * tasks are nudged up within their priority band so they never sit behind a
 * non-VIP of equal priority.
 */
export function byQueueOrder(a: ServiceTask, b: ServiceTask): number {
  const rank = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
  if (rank !== 0) return rank
  if (a.vip !== b.vip) return a.vip ? -1 : 1
  return new Date(a.blockTime).getTime() - new Date(b.blockTime).getTime()
}

/** Count of open (accepted/in-progress) tasks currently on a crew member. */
export function activeTaskCount(crewId: string, tasks: ServiceTask[]): number {
  return tasks.filter((t) => t.assignedCrewId === crewId && isActive(t.status)).length
}

/**
 * Auto-assignment pick, modeling "proximity + current workload": prefer an
 * on-shift tech already working the task's zone, then the one with the lightest
 * active workload. Returns null when no one is on shift.
 */
export function pickAutoAssignee(
  task: ServiceTask,
  crew: CrewMember[],
  tasks: ServiceTask[],
): CrewMember | null {
  const onShift = crew.filter((c) => c.onShift)
  if (onShift.length === 0) return null

  return [...onShift].sort((a, b) => {
    const zoneA = a.zone === task.zone ? 0 : 1
    const zoneB = b.zone === task.zone ? 0 : 1
    if (zoneA !== zoneB) return zoneA - zoneB
    return activeTaskCount(a.id, tasks) - activeTaskCount(b.id, tasks)
  })[0]
}
