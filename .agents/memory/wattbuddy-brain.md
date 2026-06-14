---
name: SunPay Brain narration layer
description: How the "Brain" UI narration feature surfaces simulator output as a named AI, and the constraints it must respect.
---

# The SunPay Brain

A UI narration layer that surfaces existing simulator / value-flow outputs as a named "AI". It is **not** ML/LLM — all narrated numbers are interpolated from `simulate()` / `simulateTomorrow()` at request time.

## Hard constraints (from the brief)
- No new ML/LLM, no new charting/AI deps.
- Never modify simulator / valueFlow **calculation** logic. The Brain only reads constants (e.g. `HOMEFLEX` tariff) and simulator outputs.
- Brain copy: calm voice, **lead with a real number, end with an action + Rand value**. No emoji, no exclamation marks.

## Voice contract — easy to regress
Tier templates live in `artifacts/api-server/src/brain/templates.ts` (one fn per tier 1–7). When editing copy:
- Observation should lead with an interpolated number where the tier allows.
- Recommendation should end with the action + an interpolated Rand value.
- **Why:** code review failed an earlier pass because L6 led with text and L7's recommendation had no Rand value. Keep numeric tokens interpolated (use the `zar`/`zarKwh`/`kwh` helpers + `HOMEFLEX` constants) rather than hardcoded literals so copy can't drift from the tariff.
- Product-spec constants the brief itself uses verbatim ("10 kWh battery", "top 20%") are acceptable as literals.

## Tier gating for the persisted ledger
`ledger.ts` generates entries once on first load, gated by tier: dispatch L6+, shift L5, export L4, watch L1–3. Confidence = `high` if 7-day daily-bill coefficient of variation < 0.10, else `medium` (`computeConfidence`).

## Testing authed endpoints (no dev-login route)
Auth is Replit OIDC; there is no dev login and the screenshot tool can't drive OIDC. To test `/api/brain/*` from the shell: insert a `sessions` row with `sess` jsonb `{user:{id:<userId>}, access_token:"dev", expires_at:9999999999}` (far-future `expires_at` skips token refresh in `authMiddleware`), then `curl` with `Cookie: sid=<sid>` and `X-Forwarded-Proto: https` against `localhost:80/api/brain/...`. Delete the row after. Demo user `58150051` is tier L7.
