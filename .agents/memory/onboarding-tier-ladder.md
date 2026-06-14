---
name: Onboarding tier ladder + deferrals
description: How onboarding capabilities map to tier, and the known deferrals in the v2 onboarding flow.
---

The Brain/tier system computes tier from an **ordered gate chain**: `eskom_account → smart_meter → solar → sseg → battery → dispatchable_inverter → vpp`. Tier = position of the first unmet gate. Gates after a gap don't count until the gap is filled.

Consequences for the 3-screen onboarding (location → capabilities → bill):
- Onboarding has **no card for SSEG registration or VPP**, so onboarding-only users cap at **tier 4** even if they select battery + inverter (those caps are still recorded, they just don't advance tier past the sseg gate). This is expected ladder behavior, not a bug.
- Brain insight text at tier 4 recommends a battery — a pre-existing template/tier alignment quirk in the Brain layer. Do not "fix" it from onboarding; the Brain endpoints/simulator are off-limits.

Deferrals carried by onboarding v2:
- `startingProfile` is removed from the flow/API surface, but the DB column is still `NOT NULL`. A sentinel (`onboarding_v2`) is written on insert. Truly dropping the write needs a migration to make the column nullable/defaulted.
- The bill screen shows Rand brackets but the payload field is `monthlyConsumptionKwh`; bracket values are mapped as **kWh**, not converted from Rand (avoids tariff math). Revisit if real Rand→kWh conversion is wanted.

On update (settings or re-onboarding), the route reads the existing capability row and **preserves current `sseg`/`vpp`** so an edit can't silently downgrade a user who already registered.

**Why:** these are intentional scoping decisions, not oversights — keep them consistent and surface them rather than re-deriving or "fixing" them.
