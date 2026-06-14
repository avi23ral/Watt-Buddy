# SunPay — Full App Overview (Handoff for Claude)

> Purpose of this file: a complete, self-contained explanation of what SunPay is,
> how it's built, and how every part works — so you can hand it to Claude and then
> describe the improvements you want. Read this top-to-bottom; it assumes no prior
> context.

---

## 1. What SunPay is (the product)

SunPay is a **South African Eskom Homeflex "prosumer" web app**. A prosumer is a
household that both *consumes* and *produces* electricity (solar + battery). South
Africa's utility, Eskom, has a tariff called **Homeflex** that lets these households
earn money by exporting power and shifting usage out of expensive peak windows.

SunPay's job is to **guide a household up an "energy ladder"** — from a plain grid
customer to a fully grid-interactive "Grid Hero" who earns money from a Virtual
Power Plant (VPP). At each rung it shows them what they'd earn, what the next step
costs, and connects them to partners who can install the hardware.

**Positioning / tone:** It's framed as a **financial product**, not an engineering
tool. Think Monzo / Wise — calm, confident, money-forward language. Rand (R) values
everywhere, no jargon dumps, no emojis in product copy.

**Brand palette (the "Karoo" system):**
- Deep Karoo navy `#0B2E4F` — primary
- Highveld Gold `#F4B43C` — signal / call-to-action accent
- Veld Green `#1A7A5E` — "earned"/success states
- Bone `#FAF8F3` — background
- Typography uses true bold (700), tabular figures for numbers, lucide icons at 1.75 stroke.

> Note: the app was originally called **Wattbuddy** and was renamed to **SunPay**.
> All *user-facing* text says SunPay. Some *internal* identifiers still say
> "wattbuddy" on purpose (see §9) — that's not a bug, renaming them is risky.

---

## 2. The core concept: the 7-tier Energy Ladder

Everything in the app revolves around a 7-level ladder. Each level is unlocked by a
"gate" (a capability the household proves it has). The gates are sequential — you
unlock them in order.

| Tier | Name | Gate unlocked | What it means | How they earn |
|------|------|---------------|----------------|---------------|
| L1 | Joiner | `eskom_account` | On the grid, Eskom account linked | Bill visibility only |
| L2 | Connected | `smart_meter` | Smart meter installed, interval data flows | Time-of-use awareness |
| L3 | Producer | `solar` | Solar panels producing | Self-consumption savings |
| L4 | Registered | `sseg` | SSEG-registered (legal to export) | Homeflex export credits |
| L5 | Storer | `battery` | Battery installed | Peak-avoidance arbitrage |
| L6 | Dispatchable | `dispatchable_inverter` | Inverter SunPay can remotely call | Dispatch revenue (SunPay takes 15% clearing fee) |
| L7 | Grid Hero | `vpp` | Enrolled in Virtual Power Plant | VPP capacity payments + dispatch revenue |

- The 7 gates in order: `eskom_account → smart_meter → solar → sseg → battery → dispatchable_inverter → vpp`.
- **Tier is computed**, never stored as a number: the server walks the gate list and
  returns the index of the first gate the household *hasn't* unlocked. All seven gates
  unlocked = L7.
- During onboarding a user picks a **starting profile** which pre-flips a set of gates
  (e.g. "Solar & Battery" starts you at L5). Profiles map to gate sets in `tier.ts`.

**The referral reward** mentioned in onboarding ("earn R1,000 when you reach L7") is
the headline incentive — a referred user who climbs to the top tier triggers a payout.
(Note: the current *code* credits the **referrer** R50 / 500 points when the referred
user reaches L3 — see §8. The "R1,000 at L7" is the marketing promise shown in the UI;
the backend reward schedule may need to be aligned to it — flag this as a possible
improvement area.)

---

## 3. Tech stack & repo shape

It's a **pnpm monorepo** (multiple packages in one repo). Node 24, TypeScript 5.9.

```
artifacts/              # deployable apps
  api-server/           # the Express backend (the brains)
  wattbuddy/            # the React web frontend (the SunPay UI — dir still named wattbuddy)
  mockup-sandbox/       # internal design/prototyping tool (not part of the product)
lib/                    # shared libraries
  api-spec/             # openapi.yaml — the SINGLE SOURCE OF TRUTH for the API contract
  api-zod/              # auto-generated Zod validation schemas (from openapi.yaml)
  api-client-react/     # auto-generated React Query hooks + TS types (from openapi.yaml)
  db/                   # Drizzle ORM schema + DB client
  replit-auth-web/      # auth helper hook for the frontend
```

**Key architectural rule — contract-first:**
The API is defined *once* in `lib/api-spec/openapi.yaml`. Running
`pnpm --filter @workspace/api-spec run codegen` regenerates:
- `lib/api-zod/**` → Zod schemas the **server** uses to validate every request/response
- `lib/api-client-react/**` → typed hooks (e.g. `useGetMe`, `useCompleteOnboarding`) the **frontend** uses

So the flow for any API change is: **edit openapi.yaml → run codegen → implement the
server route → use the generated hook in the frontend.** Frontend and backend can never
silently drift because both sides are generated from the same spec.

**Stack details:**
- Backend: Express 5, Drizzle ORM, PostgreSQL. Built with esbuild into a single bundle.
- Frontend: React + Vite, **Wouter** for routing (not React Router), **TanStack Query**
  for data fetching, **shadcn/ui** components, **Recharts** for charts.
- Auth: Replit Auth (OpenID Connect). Sessions are cookie-based.
- Logging: pino. **Never `console.log` in server code** — routes use `req.log`, and a
  global error handler returns JSON `{error}` for any unhandled exception.

---

## 4. The data model (PostgreSQL via Drizzle)

Source of truth: `lib/db/src/schema/wattbuddy.ts` (+ `auth.ts` for users/sessions).

- **users / sessions** — managed by Replit Auth.
- **households** — one per user. Stores: suburb (shown as "City" in the UI), province,
  monthlyConsumptionKwh, solarKw, batteryKwh, tariff (always "homeflex"), startingProfile,
  and `simSeed` (a deterministic random seed so the simulation is stable per household).
- **capabilities** — one row per household, 7 booleans (one per gate). This is what
  drives the tier calculation.
- **points_ledger** — append-only log of points/rand/kWh events (gamification + lifetime totals).
- **streaks** — per-household streak counters: export_days, peak_avoid_days, dispatch_days.
- **gate_events** — record of gate verifications.
- **recommendations** — cached AI-generated "next move" suggestions.
- **referral_codes** — each user's own shareable code.
- **referrals** — records of who referred whom and the payout status.

**Cascade behaviour (important):** deleting a household cascades to capabilities,
streaks, points, gate_events, recommendations. But `referral_codes` and `referrals`
reference the **user**, not the household, so they're deleted explicitly on reset.

---

## 5. The backend API (Express routes)

All under `/api`. Defined in `artifacts/api-server/src/routes/`.

| Endpoint | Method | What it does |
|----------|--------|--------------|
| `/api/healthz` | GET | Health check |
| `/api/auth/user` | GET | Current logged-in user |
| `/api/login`, `/api/callback`, `/api/logout` | GET | Replit Auth OIDC flow |
| `/api/mobile-auth/*` | POST | Token exchange for a future mobile client |
| `/api/me` | GET | **The main snapshot** — user + household + tier + capabilities + headline earnings |
| `/api/onboarding` | POST | Create/update household, seed capabilities, referral code, streaks, points |
| `/api/onboarding` | DELETE | **Reset account** — wipes everything so you can re-run onboarding |
| `/api/gates/:gate/verify` | POST | Prove a capability → flips a gate → moves you up a tier |
| `/api/ladder` | GET | Full ladder state (all tiers, which are unlocked, what's next) |
| `/api/value-flow` | GET | The money breakdown: household vs SunPay vs Eskom |
| `/api/simulation/today` | GET | A simulated day of 15-min interval data (solar, usage, battery, grid) |
| `/api/points/summary` | GET | Points totals, by source, streaks |
| `/api/recommendations` | GET | AI "next move" suggestion (with deterministic fallback) |
| `/api/partners/:tier` | GET | Partner offers relevant to a given tier |
| `/api/referrals/me` | GET | Your referral code + who you've referred |
| `/api/referrals/apply` | POST | Apply someone's referral code |

### How `/api/me` works (the heart of the app)
`buildMeSnapshot()` (in `lib/snapshot.ts`):
1. Loads the household + capabilities.
2. Computes tier from capabilities.
3. Runs the **simulator** for today to get energy totals.
4. Runs the **value-flow** calc to split the money three ways.
5. Returns a headline: monthly savings, SunPay revenue, Eskom avoided cost, lifetime kWh, lifetime points.

If there's no household yet, it returns a tier-1 empty snapshot (this is how the
frontend knows to redirect to onboarding).

---

## 6. The simulator (`lib/simulator.ts`)

This is the engine that makes the numbers feel real. It's **deterministic** — same
household + same day = same result — driven by `simSeed`.

- Models a full day as **96 fifteen-minute intervals**.
- Generates a solar production curve (sun ~06:00–18:30, peak ~12:30), scaled by the
  household's panel size and the **province's solar irradiance** (Northern Cape is
  sunniest at 6.5, KZN least at 5.2 kWh/kWp).
- Generates a household consumption curve, scaled to their stated monthly usage.
- Simulates battery charge/discharge, grid import/export, and (at L6+) **dispatch**:
  pushing battery energy to the grid during peak windows.
- Applies **time-of-use tariffs** (`tariff.ts`): peak/standard/off-peak import rates
  and export credit rates.
- Outputs per-interval data + daily totals (kWh flows, bill, savings).

Capabilities gate what's simulated: no solar flag = no solar generation; no battery
flag = no storage; no dispatchable inverter = no dispatch revenue.

---

## 7. The value-flow calc (`lib/valueFlow.ts`)

Takes the simulated daily totals × 30 and splits the monthly money into **three actors**:

- **Household earns:** self-consumption savings, Homeflex export credits, their share of
  dispatch revenue, VPP capacity payments.
- **SunPay earns:** a **15% clearing fee** on dispatch revenue, plus a VPP aggregator fee.
- **Eskom avoids:** ~R12/kWh in avoided "peaker" (emergency generation) cost for every
  kWh the household dispatches during peak.

This three-way split is the core story SunPay tells: *everybody wins.* It's shown on the
Earnings (value-flow) page.

All the rand figures are **illustrative** (clearly labelled as such in the assumptions),
not live billing data.

---

## 8. Gamification: points, streaks, referrals

- **Points** are awarded for unlocking gates (50 pts each at onboarding for pre-flipped
  capabilities) and other events, logged in `points_ledger`.
- **Streaks** track consecutive days of good behaviour (exporting, avoiding peak, dispatching).
- **Referrals:** every user gets a code. When you onboard with a friend's code, a
  `referrals` row is created. **Current backend logic:** when the *referred* user reaches
  **L3 (Producer)**, the *referrer* is credited **R50 + 500 points**. The UI onboarding
  screen promises **R1,000 at L7** — so the marketing promise and the coded reward are
  not yet aligned. (Likely improvement target.)

---

## 9. The frontend (the SunPay UI)

React app in `artifacts/wattbuddy/`. Pages in `src/pages/`:

- **login.tsx** — marketing landing + sign-in. Big logo, 3-stat proof row, an animated
  Sankey diagram (sun → array → SunPay Hub → home/battery/grid, with a cash-return curve).
- **onboarding.tsx** — 3-or-4 step wizard: pick starting profile → city + province +
  consumption → (solar details if applicable) → referral code. Ends by calling
  `POST /onboarding`.
- **home.tsx** — the dashboard: greeting, 3 hero cards (Earned / Available / Peak solar),
  a chart (solar + usage areas, battery state-of-charge line), and a right rail
  (next move, earning power, referrals).
- **ladder.tsx** — the 7-tier climb, showing current position and next gate.
- **value-flow.tsx** — the Earnings page: the household/SunPay/Eskom money split.
- **points.tsx** — points, streaks, history.
- **referrals.tsx** — your code + who you've referred.
- **settings.tsx** — profile + the **Reset account** card (wipes data, re-runs onboarding).
- **not-found.tsx** — 404.

Navigation (`components/layout.tsx`): sidebar on desktop, bottom tab bar on mobile.
Tabs: Home, Ladder, Earnings, Settings.

**Data layer:** every page uses generated TanStack Query hooks (e.g. `useGetMe`,
`useGetLadder`). No hand-written fetch calls.

---

## 10. Naming: SunPay vs "wattbuddy" (read before "fix the name everywhere")

- **All user-facing copy says SunPay.** Done.
- The following still literally say "wattbuddy" **on purpose** — they are internal
  identifiers, invisible to users, and renaming them is a risky cross-cutting refactor
  with zero user benefit:
  - the package name `@workspace/wattbuddy` and the folder `artifacts/wattbuddy/`
  - the artifact id `artifacts/wattbuddy` in the Replit registry
  - the OpenAPI `info.title` (the codegen tooling derives generated filenames from it —
    changing it breaks every generated import path)
  - generated files under `lib/api-zod/generated/**` and `lib/api-client-react/generated/**`
    (these regenerate from the spec; don't hand-edit them)

If a future request is "rename it everywhere including internals", that's a deliberate,
bigger task — call it out, don't do it silently.

---

## 11. Known recent fixes (so you don't re-report them)

- **Settings was hidden** — it was labelled "Profile" and gated to dev-only. Now visible
  as "Settings" for all users, with the Reset card inside.
- **Onboarding step counter** said "4 of 3" — fixed; referral is always the last step.
- **Referral confirmation** — typing a code now shows a green "Code accepted, R1,000 at L7" callout.
- **Complete Setup 500 error** — the `simSeed` was an unsigned 32-bit value that
  overflowed the Postgres `integer` column (~half of all signups failed). Fixed by
  coercing to a signed int. Also added a global JSON error handler.
- **Reset left orphaned referral rows** — now wipes referral code + referral records.
- **Negative export credits** possible from simulator noise — clamped to ≥ 0.
- **AI recommendation route** could 500 on a schema mismatch — now safe-parses with a fallback.
- **Province dropdown** was hardcoded — now driven by the generated enum so it can't drift.

---

## 12. Open questions / likely improvement areas (my suggestions)

These are things worth deciding on — you may want to direct some of these:

1. **Referral reward mismatch** — UI promises R1,000 at L7; backend pays R50 at L3.
   Pick one and make them consistent.
2. **Verification is self-serve** — gates are unlocked by the user asserting they have
   the capability (no real proof / document upload / partner confirmation). Fine for a
   demo; needs real verification for production.
3. **All rand figures are illustrative**, not from real Eskom billing. Real integration
   (meter data, actual tariffs) would be a major feature.
4. **No real payments** — there's no actual money movement, payout, or bank integration.
5. **Mobile app** — there's auth scaffolding for a mobile client but no mobile app yet.
6. **Partners are placeholders** ("Coming soon") — no real partner integrations.
7. **No tests** — there's no automated test suite covering the simulator or value-flow math.

---

## 13. How to run / operate

- `pnpm --filter @workspace/api-server run dev` — API server
- `pnpm --filter @workspace/wattbuddy run dev` — web frontend
- `pnpm --filter @workspace/api-spec run codegen` — regenerate hooks + schemas after editing openapi.yaml
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm run typecheck` — full typecheck across all packages
- Required env: `DATABASE_URL`, `SESSION_SECRET`

---

*End of overview. Tell Claude what you'd like to improve and reference the section
numbers above where useful.*
