---
name: Wattbuddy/SunPay tier model
description: How prosumer tiers L1–L7 are derived and the L7 seeding gotcha
---
Tier is derived from the 7 ordered capability gates (eskom_account, smart_meter, solar, sseg, battery, dispatchable_inverter, vpp) via `tierFromCaps` in `artifacts/api-server/src/lib/tier.ts` — it returns the index of the first false gate, or 7 if all true.

**Gotcha:** No `startingProfile` can produce L7. `PROFILE_CAPS` maxes out at `solar_battery_dispatchable`, which leaves `vpp=false` (that's L6 Dispatchable). To seed/force an L7 "Grid Hero" demo household you must set `capabilities.vpp=true` directly in the DB; onboarding alone cannot reach it.

**Why:** VPP enrolment is modelled as an out-of-band action, not a starting profile, so the highest self-serve onboarding tier is L6.

**Next-gate vs achieved mismatch (latent off-by-one):** `tierFromCaps` returns a *next-gate* number (position of the first missing gate, e.g. solar-only → 3 even though solar is the 3rd gate already owned). But the consumer layers are authored for the *achieved* gate: `TIER_DEFS[n-1].description` ("L3 Producer: Solar producing…"), the Brain insight templates, and `actionForTier` in `brain/ledger.ts` all assume the user *has* the gate at tier n. Net effect: a partial household displays one rung too high and gets the insight/ledger for a capability it doesn't own yet (e.g. solar-but-unregistered shows L4 "Registered" + export insight, and its export-keyed ledger generates 0 rows because export credit is R0 without SSEG).
**How to apply:** Surfaced most visibly by demo personas. Changing `tierFromCaps` to the achieved model (`return i`) realigns labels/insights/ledger but shifts every partial user app-wide and contradicts the onboarding "cap at tier 4" behaviour — treat it as a product decision, not a seeding fix.
