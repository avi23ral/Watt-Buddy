# [Project name]

_Replace the heading above with the project's name, and this line with one sentence describing what this app does for users._

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm seed:partners` — (re)seed the partner catalogue (idempotent upsert; safe to re-run)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- DB schema (source of truth): `lib/db/src/schema/wattbuddy.ts`
- API contract (source of truth): `lib/api-spec/openapi.yaml` → codegen produces Zod schemas + React Query hooks
- API server routes: `artifacts/api-server/src/routes/` (registered in `routes/index.ts`)
- Partner catalogue (source of truth): `artifacts/api-server/src/lib/partners.ts` (seed data, initials map, CTA defaults); served via `routes/partners.ts`. Web never hardcodes catalogue data. See `.agents/memory/wattbuddy-partners.md`.
- SunPay Brain narration backend: `artifacts/api-server/src/brain/` (`templates.ts`, `engine.ts`, `forecast.ts`, `ledger.ts`)
- Web app: `artifacts/wattbuddy/src/` (pages in `pages/`, shared UI in `components/`)
- Theme tokens: `artifacts/wattbuddy/src/index.css` — `primary` = Karoo navy, `signal` = Highveld Gold (CTA/cash), `accent` = Veld Green (earned)

## Architecture decisions

- The "SunPay Brain" is a narration layer, not ML/LLM — it interpolates numbers from the simulator at request time and never modifies calc logic. See `.agents/memory/wattbuddy-brain.md`.
- Auth is Replit OIDC; there is no dev-login route. `authMiddleware` skips token refresh when `expires_at` is in the future.
- Icons: lucide-react only (no @tabler).

## Product

SunPay is a South African Eskom Homeflex prosumer web app with a financial-product tone. It helps solar/battery households see and grow the Rand value of their energy: a simulator-driven dashboard, a value-flow (earnings) view, and the "SunPay Brain" — a calm, named narration layer that surfaces the user's next best move, a tomorrow forecast strip, "why this?" reasoning, and a monthly ledger of what the Brain did for them.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Onboarding caps map to tier via an ordered gate chain (`eskom→smart_meter→solar→sseg→battery→dispatchable_inverter→vpp`); there is no SSEG/VPP onboarding card, so onboarding-only users cap at tier 4. See `.agents/memory/onboarding-tier-ladder.md`.
- `OnboardingInput` no longer carries `startingProfile`; the DB column is still NOT NULL so the route writes the `onboarding_v2` sentinel. Removing the write needs a migration (deferred).
- On settings/re-onboarding update, the route preserves existing `sseg`/`vpp` caps so an edit can't downgrade a registered user.
- To test authed API endpoints from the shell, insert a `sessions` row and pass `Authorization: Bearer <sid>` through `localhost:80` (no dev-login route, no `python3` — use `jq`). See `.agents/memory/dev-session-auth.md`.
- After editing `openapi.yaml`, run `pnpm --filter @workspace/api-spec run codegen` before typecheck.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
