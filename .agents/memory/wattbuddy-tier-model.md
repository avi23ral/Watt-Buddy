---
name: Wattbuddy/SunPay tier model
description: How prosumer tiers L1–L7 are derived and the L7 seeding gotcha
---
Tier is derived from the 7 ordered capability gates (eskom_account, smart_meter, solar, sseg, battery, dispatchable_inverter, vpp) via `tierFromCaps` in `artifacts/api-server/src/lib/tier.ts` — it returns the index of the first false gate, or 7 if all true.

**Gotcha:** No `startingProfile` can produce L7. `PROFILE_CAPS` maxes out at `solar_battery_dispatchable`, which leaves `vpp=false` (that's L6 Dispatchable). To seed/force an L7 "Grid Hero" demo household you must set `capabilities.vpp=true` directly in the DB; onboarding alone cannot reach it.

**Why:** VPP enrolment is modelled as an out-of-band action, not a starting profile, so the highest self-serve onboarding tier is L6.
