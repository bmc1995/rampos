// Aircraft-specific tow checklists for Module 4.
//
// Every tow runs the base procedure; types with known cautions (steering
// limits, gust locks) get extra items from the aircraft model database. Kept
// as data — not UI — so procedures can change without touching components,
// mirroring the configurable-checklist approach of the fueling workflow.

import type { TowChecklistItem } from './types'

/** The procedure every tow follows, in order. */
const BASE_CHECKLIST = [
  'Towbar and shear pin inspected',
  'Brakes released — bypass/steering pin installed',
  'Chocks pulled, area walked: wingtips and tail clear',
  'Wingwalker briefed and in position',
  'Beacon on · comms established with brake rider',
]

/** Extra cautions keyed by aircraft type. */
const TYPE_CHECKLIST: Record<string, string[]> = {
  'Gulfstream G650': ['Verify nosewheel steering lockout — tow limit ±82°'],
  'Bombardier Global 7500': [
    'Tow speed ≤ 5 kt — verify wingtip clearance on taxilane',
  ],
  'Beechcraft King Air 350': ['Rudder gust lock removed before tow'],
  'Pilatus PC-12': ['Do not exceed nosewheel turn limit ±60°'],
}

/** The full checklist for a tow of the given type, all items unchecked. */
export function buildTowChecklist(aircraftType: string): TowChecklistItem[] {
  const labels = [...BASE_CHECKLIST, ...(TYPE_CHECKLIST[aircraftType] ?? [])]
  return labels.map((label, i) => ({ id: `tc_${i + 1}`, label, done: false }))
}
