---
name: Deploy build vs root build & vite PORT guard
description: Why root `pnpm run build` and per-artifact deploy builds differ, and how vite configs must guard PORT.
---

Deployment does NOT run the root `pnpm run build`. Each artifact deploys via its own
`.replit-artifact/artifact.toml` `[services.production].build` (scoped, e.g.
`pnpm --filter @workspace/wattbuddy run build`) with `[services.env]` providing `PORT`/`BASE_PATH`.
The dev-only `mockup-sandbox` (kind `design`, the Canvas) has no `production` section and is never deployed.

**Vite config rule:** in each Vite artifact's `vite.config.ts`, only require/validate `PORT` when
serving (`process.argv` includes `dev`/`preview`), never for `vite build`. `BASE_PATH` should fall
back to a sane default when unset rather than throwing.

**Why:** the guards run at config-load time, so a hard `throw` on missing `PORT`/`BASE_PATH` makes
bare `pnpm run build` (the documented root command) crash even though `vite build` needs no server
port. Deploys still pass because they set the env explicitly; only env-less local/root builds broke.

**How to apply:** when adding a new Vite artifact or editing these configs, keep PORT enforcement
serve-only. To verify the root build is healthy: `env -u PORT -u BASE_PATH pnpm run build`.

**Standby builds:** an autoscale/cloud_run deployment build that shows `failed` with only a few log
lines ending in "Using Standby Build" (no compile error) is a superseded redundant build, not a code
failure. Confirm real health via `getDeploymentInfo()` (`hasSuccessfulBuild`/`isDeployed`) rather
than trusting that single failed entry.
