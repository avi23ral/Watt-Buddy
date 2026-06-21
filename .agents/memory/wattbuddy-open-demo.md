---
name: wattbuddy open-demo public link
description: How the SunPay public open-demo works — no third-party login, one-step persona picker, and boot-time data seeding for the separate prod DB.
---

# Open-demo public link (wattbuddy / SunPay)

The app is a fully public open demo. There is **no third-party sign-in**
(Replit OIDC / Google / Microsoft were removed). Visitors land on a one-step
persona-picker login and click a persona (Thabo / Naledi / Sipho) to enter.

How it works:
- `routes/auth.ts` only has `/auth/user` (session probe) and `/logout` (plain
  session clear + redirect). All OIDC login/callback/mobile-auth routes were
  deleted. `lib/auth.ts` still exports `getOidcConfig` but nothing calls it on
  the normal path (persona sessions carry no `expires_at`, so authMiddleware
  never refreshes).
- The persona endpoints `/api/dev/persona-login` + `/api/dev/personas` ARE the
  login mechanism and are now **always mounted** in `routes/index.ts` (no longer
  gated by `ENABLE_DEMO_PERSONAS`). persona-login is allowlisted to
  `@sunpay.local` only and self-heals: if the persona row is missing it calls
  `seedPersona` on demand before minting the session.
- Frontend: `protected-route.tsx` redirects unauthenticated visitors to
  `/login`; `login.tsx` fetches `/api/dev/personas` and renders the picker;
  `useAuth().login` now navigates to the in-app `/login` (not `/api/login`).

**Why / non-obvious requirements:**
- **Production uses a SEPARATE database** from development (the read replica in
  the database skill confirms this). It has the schema but starts with NO data —
  personas AND partners are both empty on a fresh publish. (Earlier belief that
  prod shared the dev DB was WRONG.)
- Because prod DB writes aren't reachable from the agent (executeSql production
  is read-only), seeding is done by **idempotent boot-time DATA seeding** in
  `index.ts` → `ensurePartnersSeeded()` + `ensurePersonasSeeded()` from
  `lib/seed-runtime.ts`. This is row seeding into existing tables, NOT schema
  DDL, so it does not violate the publish-time schema-migration rules. It never
  deletes existing persona data and is safe to re-run every cold start.
- Deployment **visibility must be "public"** in the Publish UI (already set).
- The user must **re-publish** after these code changes for prod to pick them up
  (publishing copies code + schema, not data — the boot seed handles data).

**How to apply:** if the demo link shows a login wall or empty data in prod,
check (1) deployment visibility is public, (2) the latest code was published so
boot seeding runs, (3) `/api/dev/persona-login` returns 200 (self-heals if not).
