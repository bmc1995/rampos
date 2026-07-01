// Placeholder data for the Live Arrival Board.
//
// There is no backend yet — this stands in for what the separate API project
// will eventually serve (ADS-B feed via FlightAware AeroAPI, customer CRM, and
// a weather provider). `arrivalsClient.ts` is the only module that imports this;
// when the real API exists, that client swaps these returns for `fetch` calls
// and this file can be deleted.
//
// Times are computed ONCE at module load, as absolute timestamps offset from
// "now", so the board's countdowns genuinely tick down and the 15/5-minute
// proximity alerts actually fire while the page is open.

import type { CustomerProfile, Flight, Weather } from './types'

const BASE = Date.now()

/** Absolute ISO timestamp `minutes` from module-load time (negative = past). */
function at(minutes: number): string {
  return new Date(BASE + minutes * 60_000).toISOString()
}

export const MOCK_FLIGHTS: Flight[] = [
  // Two inbound flights are seeded just above the alert thresholds (15.4 and
  // 5.4 min) so the proximity notifications fire ~25s after the board opens.
  {
    id: 'f_inb_1',
    direction: 'inbound',
    tailNumber: 'N550GD',
    aircraftType: 'Gulfstream G650',
    originIcao: 'KTEB',
    status: 'enroute',
    scheduledTime: at(14),
    estimatedTime: at(15.4),
    parkingPosition: 'F4',
  },
  {
    id: 'f_inb_2',
    direction: 'inbound',
    tailNumber: 'N720JC',
    aircraftType: 'Cessna Citation CJ3',
    originIcao: 'KLAS',
    status: 'approaching',
    scheduledTime: at(7),
    estimatedTime: at(5.4),
    parkingPosition: 'A2',
  },
  {
    id: 'f_inb_3',
    direction: 'inbound',
    tailNumber: 'N88AX',
    aircraftType: 'Bombardier Global 7500',
    originIcao: 'KASE',
    status: 'enroute',
    scheduledTime: at(40),
    estimatedTime: at(42),
    parkingPosition: 'G1',
  },
  {
    id: 'f_inb_4',
    direction: 'inbound',
    tailNumber: 'N410RM',
    aircraftType: 'Pilatus PC-12',
    originIcao: 'KABQ',
    status: 'scheduled',
    scheduledTime: at(73),
    estimatedTime: at(73),
  },
  {
    id: 'f_inb_5',
    direction: 'inbound',
    tailNumber: 'N219SW',
    aircraftType: 'Embraer Phenom 300',
    originIcao: 'KDEN',
    status: 'on_blocks',
    scheduledTime: at(-12),
    estimatedTime: at(-9),
    parkingPosition: 'B7',
  },
  // Outbound — countdowns are to estimated block-off time.
  {
    id: 'f_out_1',
    direction: 'outbound',
    tailNumber: 'N67TF',
    aircraftType: 'Dassault Falcon 2000',
    destinationIcao: 'KSFO',
    status: 'boarding',
    scheduledTime: at(10),
    estimatedTime: at(8),
    parkingPosition: 'C3',
  },
  {
    id: 'f_out_2',
    direction: 'outbound',
    tailNumber: 'N912KP',
    aircraftType: 'Beechcraft King Air 350',
    destinationIcao: 'KPHX',
    status: 'on_blocks',
    scheduledTime: at(26),
    estimatedTime: at(26),
    parkingPosition: 'D1',
  },
]

/** Customer intelligence keyed by tail number. N410RM is intentionally absent. */
export const MOCK_CUSTOMERS: CustomerProfile[] = [
  {
    tailNumber: 'N550GD',
    operatorName: 'NetJets',
    loyaltyTier: 'Platinum',
    vip: true,
    fuelPreference: {
      fuelType: 'Jet-A+Prist',
      typicalQuantityGal: 1200,
      note: 'Single-point, top off both wings',
    },
    handlingNotes: ['Lav service on arrival', 'Two crew cars requested', 'GPU to stand'],
  },
  {
    tailNumber: 'N720JC',
    operatorName: 'Jetcraft Charter',
    loyaltyTier: 'Gold',
    vip: false,
    fuelPreference: { fuelType: 'Jet-A', typicalQuantityGal: 350 },
    handlingNotes: ['Coffee + ice on board', 'Rental car at stand'],
  },
  {
    tailNumber: 'N88AX',
    operatorName: 'Acme Industries (Owner-flown)',
    loyaltyTier: 'Platinum',
    vip: true,
    fuelPreference: {
      fuelType: 'Jet-A+Prist',
      typicalQuantityGal: 2000,
      note: 'Do not top off — fuel to 2000 gal only',
    },
    handlingNotes: ['VIP — quiet ramp handling', 'Catering delivery expected', 'Customs pre-cleared'],
  },
  {
    tailNumber: 'N219SW',
    operatorName: 'Southwind Aviation',
    loyaltyTier: 'Silver',
    vip: false,
    fuelPreference: { fuelType: 'Jet-A' },
    handlingNotes: ['Overnight hangar requested'],
  },
  {
    tailNumber: 'N67TF',
    operatorName: 'Trueflight LLC',
    loyaltyTier: 'Gold',
    vip: false,
    fuelPreference: { fuelType: 'Jet-A+Prist', typicalQuantityGal: 900 },
    handlingNotes: ['De-ice on request', 'Departure catering loaded'],
  },
  {
    tailNumber: 'N912KP',
    operatorName: 'Kilo Papa Air',
    loyaltyTier: 'Standard',
    vip: false,
    fuelPreference: { fuelType: '100LL', typicalQuantityGal: 180 },
    handlingNotes: [],
  },
]

export const MOCK_WEATHER: Weather = {
  stationIcao: 'KSDL',
  observedAt: at(-8),
  windDirDeg: 270,
  windSpeedKt: 12,
  gustKt: 19,
  visibilitySm: 10,
  tempC: 3,
  dewpointC: 1,
  category: 'MVFR',
  summary: 'Broken clouds 2,500 · light rain',
  precipitationAlert: 'Light rain — ramp surfaces wet',
  deiceHold: true,
}
