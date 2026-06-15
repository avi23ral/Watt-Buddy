---
name: wattbuddy open-demo public link
description: How the public "open demo" shareable link works (no-login persona entry) and what prod requires.
---

# Open-demo public link (wattbuddy / SunPay)

The shared production link drops anonymous visitors straight into a seeded demo
persona (default Thabo) instead of the Replit OIDC sign-in wall, and lets them
switch personas.

How it works:
- `ProtectedRoute` renders a `DemoAutoLogin` for unauthenticated visitors that
  POSTs `/api/dev/persona-login` then reloads. Reuses the existing demo session
  route (allowlisted to `@sunpay.local` personas only — no real-account access).
- After auto-login the persona email ends `@sunpay.local`, so the persona
  switcher/toggle (`shouldShowPersonaSwitcher`) shows in prod automatically.

**Why / non-obvious requirements:**
- `/api/dev/*` is gated off in production unless **`ENABLE_DEMO_PERSONAS=true`**
  (shared env). Without it, persona-login 404s and the demo falls back to /login.
- Production shares the **same database as development** (DATABASE_URL/PG* are
  global secrets, not env-scoped), so personas are already seeded in prod — no
  separate prod seeding/migration step is needed for the demo.
- Deployment **visibility must be set to "public"** in the Publish UI for the
  link to be openable by anyone (it was "private" by default).

**How to apply:** if the demo link ever shows a login wall in prod, check (1)
ENABLE_DEMO_PERSONAS is still set, (2) deployment visibility is public, (3) the
shared DB still has the three personas (`pnpm seed:personas`).
