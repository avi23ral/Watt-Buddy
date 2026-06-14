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
`seedRowFor`, initials map, logo map, category CTA defaults). Both `logoInitials` and `logoUrl`
are derived server-side from name→value maps, not DB columns.

**Logos:** real brand logo images exist for a subset of partners (`PARTNER_LOGO` map →
`logoFor`), served as static files from `artifacts/wattbuddy/public/partners/`. The API returns
`logoUrl` (web-relative path, e.g. `partners/eskom.png`) only for partners that have one; the rest
get `null` and the web component falls back to the initials box (anchor = signal ring/dot). To add
a logo: drop the file in that public dir and add a name→path entry to `PARTNER_LOGO`. The web
renders it on a white tile with `object-contain`, prefixing `import.meta.env.BASE_URL`.

**Seeding rule:** `seed-partners.ts` MUST upsert on the unique `name` key
(`onConflictDoUpdate`), then prune only partners no longer in the seed list. Never wipe-and-recreate.

**Why:** `partner_intents.partner_id` is `ON DELETE CASCADE`. A `DELETE FROM partners` before
insert erases all captured intent history and regenerates partner ids every run, which defeats
the whole intent-capture objective and breaks any stored references. Upsert keeps ids stable.

**How to apply:** when adding/removing/editing partners, edit `PARTNER_SEED`, run
`pnpm seed:partners` (esbuild-bundles the runner — api-server has no tsx). The unique index is
`partners_name_unique`; identity is `name`. If you ever need a different identity key, add a
unique index for it and change the upsert target in lockstep.
