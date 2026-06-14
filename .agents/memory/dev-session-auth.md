---
name: Dev session auth for curl
description: How to hit authenticated API endpoints from the shell without going through Replit OIDC.
---

There is no dev-login route (auth is Replit OIDC). To exercise authed endpoints from `curl`:

`getSessionId` accepts an `Authorization: Bearer <sid>` header (falls back to the `sid` cookie). So you can:
1. Insert a `users` row and a `sessions` row whose `sess` jsonb is `{"user":{"id":..,"email":..,...},"access_token":"dev","expires_at":9999999999}` with a future `expire` timestamp.
2. Call through the shared proxy: `curl -H "Authorization: Bearer <sid>" localhost:80/api/...` (always port 80, never the service port).
3. Clean up the test `sessions`/`users` rows afterward.

**Why:** lets you verify caps→tier→Brain-insight and other authed flows end-to-end without a browser/OIDC. The headless screenshot browser has no session, so `ProtectedRoute` pages (e.g. `/onboarding`) can't be screenshotted — curl is the verification path.

**How to apply:** any time you need to test authed wattbuddy endpoints or confirm server-side behavior for a specific user/household state. No `python3` in the shell — use `jq` to parse JSON.
