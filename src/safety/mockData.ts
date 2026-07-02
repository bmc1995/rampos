// Placeholder data for the Safety module.
//
// Stands in for what the separate API project will serve (documented damage,
// incident reports, and equipment inspections). `safetyClient.ts` is the only
// importer; swap its bodies for `fetch` calls when the backend exists and this
// file can be deleted. Tail numbers, crew, and equipment ids match the other
// modules so the demo tells one coherent story — e.g. TRK-1 is out of service
// here, matching its open contamination event in the fueling module.

import { buildInspectionItems } from './equipmentChecklists'
import type {
  DamageReport,
  EquipmentInspection,
  Incident,
} from './types'

const BASE = Date.now()

/** Absolute ISO timestamp `minutes` from module-load time (negative = past). */
function at(minutes: number): string {
  return new Date(BASE + minutes * 60_000).toISOString()
}

/** Ramp GPS reference used for geo-stamping (KXYZ FBO ramp). */
export const RAMP_GEO = '37.3639°N, 121.9289°W'

/** Aircraft the damage form offers in its picker (shared fleet). */
export const MOCK_AIRCRAFT_OPTIONS: { tailNumber: string; aircraftType: string }[] = [
  { tailNumber: 'N550GD', aircraftType: 'Gulfstream G650' },
  { tailNumber: 'N720JC', aircraftType: 'Cessna Citation CJ3' },
  { tailNumber: 'N88AX', aircraftType: 'Bombardier Global 7500' },
  { tailNumber: 'N67TF', aircraftType: 'Dassault Falcon 2000' },
  { tailNumber: 'N219SW', aircraftType: 'Embraer Phenom 300' },
  { tailNumber: 'N912KP', aircraftType: 'Beechcraft King Air 350' },
  { tailNumber: 'N410RM', aircraftType: 'Pilatus PC-12' },
]

export const MOCK_DAMAGE_REPORTS: DamageReport[] = [
  {
    id: 'dmg_1',
    tailNumber: 'N67TF',
    aircraftType: 'Dassault Falcon 2000',
    zones: ['right_wing'],
    severity: 'minor',
    description:
      'Pre-existing paint scuff and 2-inch scratch on the right winglet leading edge, noted on arrival before any handling.',
    photoCaptured: true,
    reportedBy: 'Rico Alvarez',
    reportedAt: at(-125),
    geo: RAMP_GEO,
    flaggedToSupervisor: true,
    customerNotified: true,
  },
  {
    id: 'dmg_2',
    tailNumber: 'N219SW',
    aircraftType: 'Embraer Phenom 300',
    zones: ['nose', 'landing_gear'],
    severity: 'moderate',
    description:
      'Existing lightning-strike burn mark near the radome and a scored nose-gear strut. Photographed at parking; owner previously advised.',
    photoCaptured: true,
    reportedBy: 'Priya Nair',
    reportedAt: at(-700),
    geo: RAMP_GEO,
    flaggedToSupervisor: true,
    customerNotified: true,
  },
]

export const MOCK_INCIDENTS: Incident[] = [
  {
    id: 'inc_1',
    type: 'near_miss',
    summary: 'GPU cart drifted toward G650 wingtip',
    description:
      'Unchocked GPU cart on a slope began rolling toward the parked G650 (N550GD) left wingtip on stand F4. Stopped by crew before contact.',
    location: 'Stand F4',
    witnesses: ['Rico Alvarez', 'Sam Whitfield'],
    correctiveAction:
      'Chocks now mandatory on all GPU carts when staged; added to pre-shift GPU inspection.',
    photoCaptured: true,
    reportedBy: 'Rico Alvarez',
    reportedAt: at(-260),
    status: 'signed_off',
    reviewedBy: 'Max Manager',
    reviewedAt: at(-180),
  },
  {
    id: 'inc_2',
    type: 'ground_damage',
    summary: 'Towbar contacted hangar door track',
    description:
      'While repositioning N912KP toward Hangar 2, the towbar shear pin sheared and the bar struck the door track. No aircraft contact; towbar bent.',
    location: 'Hangar 2 apron',
    witnesses: ['Sam Whitfield'],
    correctiveAction:
      'Towbar TOWBAR-1 removed from service pending inspection; tow speed briefing re-issued.',
    photoCaptured: true,
    reportedBy: 'Sam Whitfield',
    reportedAt: at(-40),
    status: 'under_review',
    reviewedBy: null,
    reviewedAt: null,
  },
]

/** A fully-passed inspection scored `minutes` ago by `who`. */
function passedInspection(
  id: string,
  equipmentLabel: string,
  kind: EquipmentInspection['kind'],
  who: string,
  minutes: number,
): EquipmentInspection {
  return {
    id,
    equipmentLabel,
    kind,
    items: buildInspectionItems(kind).map((item) => ({ ...item, result: 'pass' })),
    status: 'passed',
    inspectedBy: who,
    inspectedAt: at(minutes),
    deficiency: null,
    workOrderId: null,
  }
}

export const MOCK_EQUIPMENT_INSPECTIONS: EquipmentInspection[] = [
  // TRK-1 is locked out — matches its open contamination event in fueling.
  {
    id: 'insp_trk1',
    equipmentLabel: 'TRK-1',
    kind: 'fuel_truck',
    items: buildInspectionItems('fuel_truck').map((item) =>
      item.label.startsWith('Filter/separator')
        ? { ...item, result: 'fail' }
        : { ...item, result: 'pass' },
    ),
    status: 'out_of_service',
    inspectedBy: 'Rico Alvarez',
    inspectedAt: at(-185),
    deficiency: 'Filter/separator differential pressure out of range.',
    workOrderId: 'WO-2026-00412',
  },
  passedInspection('insp_trk2', 'TRK-2', 'fuel_truck', 'Priya Nair', -200),
  passedInspection('insp_gpu1', 'GPU-1', 'gpu', 'Rico Alvarez', -195),
  {
    id: 'insp_gpu2',
    equipmentLabel: 'GPU-2',
    kind: 'gpu',
    items: buildInspectionItems('gpu'),
    status: 'pending',
    inspectedBy: null,
    inspectedAt: null,
    deficiency: null,
    workOrderId: null,
  },
  {
    id: 'insp_tug1',
    equipmentLabel: 'TUG-1',
    kind: 'tug',
    items: buildInspectionItems('tug'),
    status: 'pending',
    inspectedBy: null,
    inspectedAt: null,
    deficiency: null,
    workOrderId: null,
  },
  {
    id: 'insp_towbar1',
    equipmentLabel: 'TOWBAR-1',
    kind: 'towbar',
    items: buildInspectionItems('towbar'),
    status: 'pending',
    inspectedBy: null,
    inspectedAt: null,
    deficiency: null,
    workOrderId: null,
  },
]
