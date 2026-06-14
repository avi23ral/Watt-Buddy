---
name: Partner ecosystem & intent capture
description: How the partner catalogue is seeded and served, and why reseeding must be non-destructive.
---

The partner ecosystem is a fixed catalogue (currently 17) served entirely via the API; the
web app never hardcodes catalogue data. Endpoints: `GET /api/partners` (all, grouped by
category), `GET /api/partners/{tier}` (tier-filtered, grouped), `POST /api/partners/{id}/intent`
(auth + household required, logs a `partner_intents` row, returns a success message — there is
NO real partner API integration, intent capture only).

Source of truth for the catalogue is `artifacts/api-server/src/lib/partners.ts` (`PARTNER_SEED`,
`seedRowFor`, initials map, category CTA defaults). `logoInitials` is derived server-side from a
name→initials map, not a DB column. Logos are initials-box placeholders (anchor = signal dot),
not real partner logos.

**Seeding rule:** `seed-partners.ts` MUST upsert on the unique `name` key
(`onConflictDoUpdate`), then prune only partners no longer in the seed list. Never wipe-and-recreate.

**Why:** `partner_intents.partner_id` is `ON DELETE CASCADE`. A `DELETE FROM partners` before
insert erases all captured intent history and regenerates partner ids every run, which defeats
the whole intent-capture objective and breaks any stored references. Upsert keeps ids stable.

**How to apply:** when adding/removing/editing partners, edit `PARTNER_SEED`, run
`pnpm seed:partners` (esbuild-bundles the runner — api-server has no tsx). The unique index is
`partners_name_unique`; identity is `name`. If you ever need a different identity key, add a
unique index for it and change the upsert target in lockstep.
