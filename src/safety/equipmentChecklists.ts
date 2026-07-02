// Pre-shift equipment inspection templates for Module 5.
//
// One checklist per equipment kind. Kept as data (a "configurable checklist
// engine", plan §11) so inspection items can change without an app release,
// mirroring the tow-checklist and fueling-workflow approach. `useSafety` uses
// these to seed a fresh inspection's items.

import type { EquipmentKind, InspectionItem } from './types'

const CHECKLISTS: Record<EquipmentKind, string[]> = {
  fuel_truck: [
    'Bonding cable and clamp condition',
    'Deadman control functions correctly',
    'Filter/separator differential pressure in range',
    'No fuel leaks; tires and lights serviceable',
    'Fire extinguisher present and charged',
  ],
  gpu: [
    'Output voltage/frequency within limits',
    'Cables, plugs, and connectors undamaged',
    'No fuel or oil leaks',
    'Emergency stop functions correctly',
  ],
  tug: [
    'Brakes and hydraulics serviceable',
    'Drawbar pin and hitch secure',
    'Warning beacon and lights operational',
    'Tires and tread condition',
  ],
  towbar: [
    'Shear pin correct part and condition',
    'Tow head, lugs, and locking pins secure',
    'No cracks, bending, or corrosion',
    'Wheels/casters roll freely',
  ],
}

/** Human-friendly equipment kind label. */
export function equipmentKindLabel(kind: EquipmentKind): string {
  const labels: Record<EquipmentKind, string> = {
    fuel_truck: 'Fuel truck',
    gpu: 'GPU',
    tug: 'Tug',
    towbar: 'Towbar',
  }
  return labels[kind]
}

/** A fresh set of unscored inspection items for the given equipment kind. */
export function buildInspectionItems(kind: EquipmentKind): InspectionItem[] {
  return CHECKLISTS[kind].map((label, i) => ({
    id: `ei_${i + 1}`,
    label,
    result: null,
  }))
}
