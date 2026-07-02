// Placeholder data for the Ramp module.
//
// Stands in for what the separate API project will serve (ramp survey
// positions, hangar registry, on-field aircraft, staged GPUs, and the tow
// log). `rampClient.ts` is the only importer; swap its bodies for `fetch`
// calls when the backend exists and this file can be deleted. Tail numbers
// and stands match the arrivals/dispatch/fueling placeholder data so the
// modules tell one coherent story.

import { buildTowChecklist } from './towChecklist'
import type {
  GpuUnit,
  Hangar,
  ParkedAircraft,
  RampArea,
  RampPosition,
  TowJob,
} from './types'

const BASE = Date.now()

/** Absolute ISO timestamp `minutes` from module-load time (negative = past). */
function at(minutes: number): string {
  return new Date(BASE + minutes * 60_000).toISOString()
}

/**
 * Wingspans (ft) from the aircraft model database — the real service carries
 * 800+ models; this is the subset the placeholder fleet needs.
 */
export const AIRCRAFT_WINGSPANS_FT: Record<string, number> = {
  'Gulfstream G650': 99.6,
  'Bombardier Global 7500': 104,
  'Cessna Citation CJ3': 53.3,
  'Cessna Citation M2': 47.3,
  'Embraer Phenom 300': 52.2,
  'Dassault Falcon 2000': 63.4,
  'Beechcraft King Air 350': 57.9,
  'Pilatus PC-12': 53.4,
}

function stand(id: string, area: RampArea, maxWingspanFt: number): RampPosition {
  return { id, area, hangarId: null, maxWingspanFt }
}

function hangarSlot(
  id: string,
  hangarId: string,
  maxWingspanFt: number,
): RampPosition {
  return { id, area: 'hangar', hangarId, maxWingspanFt }
}

export const MOCK_POSITIONS: RampPosition[] = [
  // North ramp — light/mid stands
  stand('A1', 'north', 60),
  stand('A2', 'north', 60),
  stand('A3', 'north', 60),
  stand('A4', 'north', 60),
  stand('B5', 'north', 60),
  stand('B6', 'north', 60),
  stand('B7', 'north', 60),
  stand('B8', 'north', 60),
  // South ramp — mid-size stands
  stand('C1', 'south', 70),
  stand('C2', 'south', 70),
  stand('C3', 'south', 70),
  stand('C4', 'south', 70),
  stand('D1', 'south', 70),
  stand('D2', 'south', 70),
  stand('D3', 'south', 70),
  stand('D4', 'south', 70),
  // Heavy ramp — G2 is the only stand surveyed for Global/BBJ-class spans
  stand('F1', 'heavy', 100),
  stand('F2', 'heavy', 100),
  stand('F3', 'heavy', 100),
  stand('F4', 'heavy', 100),
  stand('G1', 'heavy', 100),
  stand('G2', 'heavy', 110),
  // Hangar slots
  hangarSlot('H1-1', 'h1', 90),
  hangarSlot('H1-2', 'h1', 90),
  hangarSlot('H1-3', 'h1', 90),
  hangarSlot('H1-4', 'h1', 90),
  hangarSlot('H2-1', 'h2', 70),
  hangarSlot('H2-2', 'h2', 70),
  hangarSlot('H2-3', 'h2', 70),
]

export const MOCK_HANGARS: Hangar[] = [
  { id: 'h1', label: 'Hangar 1', note: 'Door 95 ft × 28 ft' },
  { id: 'h2', label: 'Hangar 2', note: 'Door 75 ft × 24 ft' },
]

export const MOCK_AIRCRAFT: ParkedAircraft[] = [
  {
    id: 'ac_n720jc',
    tailNumber: 'N720JC',
    aircraftType: 'Cessna Citation CJ3',
    wingspanFt: AIRCRAFT_WINGSPANS_FT['Cessna Citation CJ3'],
    positionId: 'A2',
    overnight: false,
    pendingServices: ['Fuel — 350 gal Jet-A'],
    parkedAt: at(-45),
  },
  {
    id: 'ac_n219sw',
    tailNumber: 'N219SW',
    aircraftType: 'Embraer Phenom 300',
    wingspanFt: AIRCRAFT_WINGSPANS_FT['Embraer Phenom 300'],
    positionId: 'B7',
    overnight: true,
    pendingServices: [],
    parkedAt: at(-720),
  },
  {
    id: 'ac_n67tf',
    tailNumber: 'N67TF',
    aircraftType: 'Dassault Falcon 2000',
    wingspanFt: AIRCRAFT_WINGSPANS_FT['Dassault Falcon 2000'],
    positionId: 'C3',
    overnight: false,
    pendingServices: ['Lavatory service'],
    parkedAt: at(-128),
  },
  {
    id: 'ac_n912kp',
    tailNumber: 'N912KP',
    aircraftType: 'Beechcraft King Air 350',
    wingspanFt: AIRCRAFT_WINGSPANS_FT['Beechcraft King Air 350'],
    positionId: 'D1',
    overnight: false,
    pendingServices: [],
    parkedAt: at(-160),
  },
  {
    id: 'ac_n550gd',
    tailNumber: 'N550GD',
    aircraftType: 'Gulfstream G650',
    wingspanFt: AIRCRAFT_WINGSPANS_FT['Gulfstream G650'],
    positionId: 'F4',
    overnight: false,
    pendingServices: ['Fuel — 1,200 gal Jet-A+Prist', 'GPU'],
    parkedAt: at(-35),
  },
  // Parked overnight by the evening crew at a stand 4 ft too narrow — the
  // wing-clearance conflict the module exists to catch. G2 is the fix.
  {
    id: 'ac_n88ax',
    tailNumber: 'N88AX',
    aircraftType: 'Bombardier Global 7500',
    wingspanFt: AIRCRAFT_WINGSPANS_FT['Bombardier Global 7500'],
    positionId: 'G1',
    overnight: true,
    pendingServices: [],
    parkedAt: at(-610),
  },
  {
    id: 'ac_n333vk',
    tailNumber: 'N333VK',
    aircraftType: 'Cessna Citation M2',
    wingspanFt: AIRCRAFT_WINGSPANS_FT['Cessna Citation M2'],
    positionId: 'H1-1',
    overnight: true,
    pendingServices: [],
    parkedAt: at(-1310),
  },
  {
    id: 'ac_n410rm',
    tailNumber: 'N410RM',
    aircraftType: 'Pilatus PC-12',
    wingspanFt: AIRCRAFT_WINGSPANS_FT['Pilatus PC-12'],
    positionId: 'H1-2',
    overnight: true,
    pendingServices: [],
    parkedAt: at(-1150),
  },
]

export const MOCK_GPU_UNITS: GpuUnit[] = [
  { id: 'gpu_1', label: 'GPU-1', positionId: 'A4' },
  { id: 'gpu_2', label: 'GPU-2', positionId: 'F4' },
  { id: 'gpu_3', label: 'GPU-3', positionId: 'H1-4' },
]

/** A `buildTowChecklist` result with every item already checked off. */
function completedChecklist(aircraftType: string) {
  return buildTowChecklist(aircraftType).map((item) => ({ ...item, done: true }))
}

export const MOCK_TOW_JOBS: TowJob[] = [
  {
    id: 'tow_1',
    aircraftId: 'ac_n410rm',
    tailNumber: 'N410RM',
    aircraftType: 'Pilatus PC-12',
    fromPositionId: 'H1-2',
    toPositionId: 'D3',
    route: 'H1-2 → D3 via hangar door',
    wingwalker: null,
    checklist: buildTowChecklist('Pilatus PC-12'),
    status: 'scheduled',
    createdAt: at(-20),
    startedAt: null,
    completedAt: null,
  },
  {
    id: 'tow_2',
    aircraftId: 'ac_n912kp',
    tailNumber: 'N912KP',
    aircraftType: 'Beechcraft King Air 350',
    fromPositionId: 'D1',
    toPositionId: 'H2-1',
    route: 'D1 → H2-1 via taxilane D',
    wingwalker: 'Sam Whitfield',
    checklist: completedChecklist('Beechcraft King Air 350'),
    status: 'in_progress',
    createdAt: at(-15),
    startedAt: at(-4),
    completedAt: null,
  },
  {
    id: 'tow_3',
    aircraftId: 'ac_n67tf',
    tailNumber: 'N67TF',
    aircraftType: 'Dassault Falcon 2000',
    fromPositionId: 'C1',
    toPositionId: 'C3',
    route: 'C1 → C3 via taxilane C',
    wingwalker: 'Priya Nair',
    checklist: completedChecklist('Dassault Falcon 2000'),
    status: 'complete',
    createdAt: at(-150),
    startedAt: at(-140),
    completedAt: at(-128),
  },
]

/** On-shift crew who can be assigned as wingwalkers (see dispatch crew). */
export const MOCK_WINGWALKERS = ['Rico Alvarez', 'Priya Nair', 'Sam Whitfield']
