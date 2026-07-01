// Placeholder data for Service Request & Task Dispatch.
//
// Stands in for what the backend will serve (service requests synced from the
// front desk + arrival feed, and the crew roster). `dispatchClient.ts` is the
// only importer; swap its returns for `fetch` calls once the API exists and
// this file can be deleted.
//
// Tail numbers deliberately match the arrival board's mock flights so the two
// modules tell one coherent story. Times are absolute timestamps offset from
// module-load "now" so countdowns tick and escalations actually fire.

import type { CrewMember, ServiceTask } from './types'

const BASE = Date.now()

/** Absolute ISO timestamp `minutes` from module-load time (negative = past). */
function at(minutes: number): string {
  return new Date(BASE + minutes * 60_000).toISOString()
}

export const MOCK_CREW: CrewMember[] = [
  { id: 'c_rico', name: 'Rico Alvarez', onShift: true, zone: 'south' },
  { id: 'c_priya', name: 'Priya Nair', onShift: true, zone: 'north' },
  { id: 'c_sam', name: 'Sam Whitfield', onShift: true, zone: 'hangar' },
  { id: 'c_jordan', name: 'Jordan Lee', onShift: false, zone: 'north' },
]

export const MOCK_TASKS: ServiceTask[] = [
  // Queued + unassigned + already ~6 min old → escalates ~20s after open.
  {
    id: 't_550gd',
    tailNumber: 'N550GD',
    aircraftType: 'Gulfstream G650',
    parkingPosition: 'F4',
    zone: 'north',
    services: [
      { type: 'fuel', detail: 'Jet-A+Prist · ~1200 gal, top off both wings' },
      { type: 'lavatory' },
      { type: 'gpu', detail: 'GPU to stand' },
    ],
    specialInstructions: 'Two crew cars requested at stand on arrival.',
    vip: true,
    priority: 'critical',
    status: 'queued',
    assignedCrewId: null,
    blockTime: at(15),
    requestedBy: 'System (arrival)',
    createdAt: at(-5.7),
    acceptedAt: null,
    startedAt: null,
    completedAt: null,
  },
  // Queued, pre-assigned but not yet accepted; escalates later (~3 min in).
  {
    id: 't_720jc',
    tailNumber: 'N720JC',
    aircraftType: 'Cessna Citation CJ3',
    parkingPosition: 'A2',
    zone: 'south',
    services: [
      { type: 'fuel', detail: 'Jet-A · ~350 gal' },
      { type: 'baggage' },
    ],
    vip: false,
    priority: 'high',
    status: 'queued',
    assignedCrewId: 'c_rico',
    blockTime: at(5),
    requestedBy: 'System (arrival)',
    createdAt: at(-3),
    acceptedAt: null,
    startedAt: null,
    completedAt: null,
  },
  // Accepted, awaiting start.
  {
    id: 't_88ax',
    tailNumber: 'N88AX',
    aircraftType: 'Bombardier Global 7500',
    parkingPosition: 'G1',
    zone: 'north',
    services: [
      { type: 'fuel', detail: 'Jet-A+Prist · to 2000 gal only — do not top off' },
      { type: 'water' },
      { type: 'gpu' },
    ],
    specialInstructions: 'VIP — quiet ramp handling. Catering delivery expected.',
    vip: true,
    priority: 'high',
    status: 'accepted',
    assignedCrewId: 'c_priya',
    blockTime: at(42),
    requestedBy: 'CSR — Dana',
    createdAt: at(-5),
    acceptedAt: at(-2),
    startedAt: null,
    completedAt: null,
  },
  // In progress on an outbound (block-off deadline close).
  {
    id: 't_67tf',
    tailNumber: 'N67TF',
    aircraftType: 'Dassault Falcon 2000',
    parkingPosition: 'C3',
    zone: 'south',
    services: [{ type: 'deice' }, { type: 'baggage' }],
    specialInstructions: 'De-ice on request — coordinate with departure slot.',
    vip: false,
    priority: 'normal',
    status: 'in_progress',
    assignedCrewId: 'c_rico',
    blockTime: at(8),
    requestedBy: 'CSR — Dana',
    createdAt: at(-10),
    acceptedAt: at(-8),
    startedAt: at(-4),
    completedAt: null,
  },
  // Completed earlier — sits in the Done column.
  {
    id: 't_219sw',
    tailNumber: 'N219SW',
    aircraftType: 'Embraer Phenom 300',
    parkingPosition: 'B7',
    zone: 'hangar',
    services: [{ type: 'fuel', detail: 'Jet-A · full' }, { type: 'oil' }],
    specialInstructions: 'Overnight hangar requested.',
    vip: false,
    priority: 'normal',
    status: 'complete',
    assignedCrewId: 'c_sam',
    blockTime: at(-9),
    requestedBy: 'System (arrival)',
    createdAt: at(-40),
    acceptedAt: at(-38),
    startedAt: at(-35),
    completedAt: at(-20),
  },
  // Low-priority parked transient.
  {
    id: 't_912kp',
    tailNumber: 'N912KP',
    aircraftType: 'Beechcraft King Air 350',
    parkingPosition: 'D1',
    zone: 'south',
    services: [{ type: 'fuel', detail: '100LL · ~180 gal' }, { type: 'water' }],
    vip: false,
    priority: 'low',
    status: 'queued',
    assignedCrewId: null,
    blockTime: at(26),
    requestedBy: 'CSR — Marcus',
    createdAt: at(-1),
    acceptedAt: null,
    startedAt: null,
    completedAt: null,
  },
]
