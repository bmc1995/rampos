// Placeholder data for the Fueling module.
//
// Stands in for what the separate API project will serve (fuel truck jobs, QC
// test logs, filter tracking, fuel-farm tank telemetry, and the movement
// ledger). `fuelingClient.ts` is the only importer; swap its bodies for `fetch`
// calls when the backend exists and this file can be deleted.

import type {
  ContaminationEvent,
  FilterElement,
  FuelMovement,
  FuelTank,
  FuelingJob,
  QcTest,
} from './types'

const BASE = Date.now()

/** Absolute ISO timestamp `minutes` from module-load time (negative = past). */
function at(minutes: number): string {
  return new Date(BASE + minutes * 60_000).toISOString()
}

/** Absolute ISO timestamp `days` from module-load time (negative = past). */
function atDays(days: number): string {
  return new Date(BASE + days * 86_400_000).toISOString()
}

export const MOCK_FUELING_JOBS: FuelingJob[] = [
  {
    id: 'fj_1',
    tailNumber: 'N550GD',
    aircraftType: 'Gulfstream G650',
    parkingPosition: 'F4',
    fuelType: 'Jet-A+Prist',
    requestedGal: 1200,
    truckId: 'TRK-1',
    status: 'queued',
    createdAt: at(-6),
    completedAt: null,
  },
  {
    id: 'fj_2',
    tailNumber: 'N720JC',
    aircraftType: 'Cessna Citation CJ3',
    parkingPosition: 'A2',
    fuelType: 'Jet-A',
    requestedGal: 350,
    truckId: 'TRK-2',
    status: 'queued',
    createdAt: at(-3),
    completedAt: null,
  },
  {
    id: 'fj_3',
    tailNumber: 'N912KP',
    aircraftType: 'Beechcraft King Air 350',
    parkingPosition: 'D1',
    fuelType: '100LL',
    requestedGal: 180,
    truckId: 'TRK-2',
    status: 'complete',
    createdAt: at(-95),
    completedAt: at(-70),
  },
]

export const MOCK_QC_TESTS: QcTest[] = [
  {
    id: 'qc_trk1',
    date: at(-30),
    truckId: 'TRK-1',
    fuelType: 'Jet-A',
    standard: 'API RP 1581 / NATA',
    parameters: [
      { id: 'water', label: 'Free water (Aqua-Glo)', spec: '≤ 30 ppm', result: null },
      { id: 'sediment', label: 'Particulate / sediment', spec: 'Clear & bright', result: null },
      { id: 'gravity', label: 'API gravity', spec: '37–51 @ 60°F', result: null },
      { id: 'membrane', label: 'Membrane color rating', spec: '≤ A/1', result: null },
    ],
    status: 'pending',
    performedBy: null,
  },
  {
    id: 'qc_trk2',
    date: at(-40),
    truckId: 'TRK-2',
    fuelType: '100LL',
    standard: 'API RP 1581 / NATA',
    parameters: [
      { id: 'water', label: 'Free water (Aqua-Glo)', spec: '≤ 30 ppm', result: 'pass' },
      { id: 'color', label: 'Fuel color (blue)', spec: 'Blue, no haze', result: 'pass' },
      { id: 'sediment', label: 'Particulate / sediment', spec: 'Clear & bright', result: 'pass' },
    ],
    status: 'passed',
    performedBy: 'Max Manager',
  },
]

export const MOCK_FILTER_ELEMENTS: FilterElement[] = [
  {
    id: 'fe_1',
    location: 'TRK-1 — filter/separator',
    fuelType: 'Jet-A',
    installedAt: atDays(-85),
    replaceIntervalDays: 90,
  },
  {
    id: 'fe_2',
    location: 'TRK-2 — fuel monitor',
    fuelType: '100LL',
    installedAt: atDays(-20),
    replaceIntervalDays: 90,
  },
  {
    id: 'fe_3',
    location: 'Fuel farm — Jet-A microfilter',
    fuelType: 'Jet-A',
    installedAt: atDays(-370),
    replaceIntervalDays: 365,
  },
]

export const MOCK_CONTAMINATION_EVENTS: ContaminationEvent[] = [
  {
    id: 'ce_1',
    detectedAt: at(-180),
    source: 'TRK-1',
    fuelType: 'Jet-A',
    description: 'Trace free water above limit on morning sump — truck taken out of service pending re-test.',
    status: 'open',
    incidentReportId: null,
  },
]

export const MOCK_FUEL_TANKS: FuelTank[] = [
  {
    id: 'tank_jeta_1',
    label: 'Jet-A Tank 1',
    fuelType: 'Jet-A',
    capacityGal: 20000,
    currentGal: 3200,
    lowThresholdGal: 4000,
  },
  {
    id: 'tank_jeta_2',
    label: 'Jet-A Tank 2',
    fuelType: 'Jet-A',
    capacityGal: 20000,
    currentGal: 14800,
    lowThresholdGal: 4000,
  },
  {
    id: 'tank_100ll',
    label: '100LL Tank',
    fuelType: '100LL',
    capacityGal: 8000,
    currentGal: 5100,
    lowThresholdGal: 1500,
  },
]

export const MOCK_FUEL_MOVEMENTS: FuelMovement[] = [
  { id: 'fm_1', at: at(-70), type: 'uplift', fuelType: '100LL', gal: -180, reference: 'Job fj_3 · N912KP' },
  { id: 'fm_2', at: at(-240), type: 'delivery', fuelType: 'Jet-A', gal: 8000, reference: 'Delivery ticket D-4471' },
  { id: 'fm_3', at: at(-360), type: 'uplift', fuelType: 'Jet-A', gal: -640, reference: 'Job fj_0 · N67TF' },
  { id: 'fm_4', at: at(-410), type: 'defuel', fuelType: 'Jet-A', gal: 120, reference: 'Defuel · N410RM' },
  { id: 'fm_5', at: at(-520), type: 'adjustment', fuelType: '100LL', gal: -15, reference: 'Meter reconciliation' },
]
