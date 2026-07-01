import type {
  CustomerProfile as CustomerProfileData,
  LoyaltyTier,
} from '../../arrivals/types'

const TIER_CLASS: Record<LoyaltyTier, string> = {
  Platinum: 'tier tier-platinum',
  Gold: 'tier tier-gold',
  Silver: 'tier tier-silver',
  Standard: 'tier tier-standard',
}

/**
 * Customer intelligence surfaced automatically for a known tail number: operator,
 * loyalty tier, VIP flag, fuel preference, and handling notes.
 */
export function CustomerProfile({ profile }: { profile: CustomerProfileData }) {
  const { operatorName, loyaltyTier, vip, fuelPreference, handlingNotes } = profile

  return (
    <div className="cust">
      <div className="cust-head">
        <span className="cust-operator">{operatorName}</span>
        <span className={TIER_CLASS[loyaltyTier]}>{loyaltyTier}</span>
        {vip && <span className="tier tier-vip">VIP</span>}
      </div>

      {fuelPreference && (
        <div className="cust-fuel">
          <span className="cust-label">Fuel</span>
          <span>
            {fuelPreference.fuelType}
            {fuelPreference.typicalQuantityGal
              ? ` · ~${fuelPreference.typicalQuantityGal} gal`
              : ''}
            {fuelPreference.note ? ` · ${fuelPreference.note}` : ''}
          </span>
        </div>
      )}

      {handlingNotes.length > 0 && (
        <ul className="cust-notes">
          {handlingNotes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
