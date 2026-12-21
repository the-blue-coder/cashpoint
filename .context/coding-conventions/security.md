# Security

This file documents cashpoint's **real** trust boundaries, as they exist in code today - not as aspirational policy. If you touch auth, webhooks, data isolation, CORS, or secrets, read this first. When in doubt, re-read the actual file referenced, not just this summary.

---

## Trust boundaries

| Entry point | Untrusted input | Guard |
| --- | --- | --- |
| `POST /api/*` (except webhooks) | `Authorization: Bearer <token>` | `App\Security\ClerkAuthenticator` - JWKS signature verification |
| `POST /api/webhook/clerk` | Clerk event payload | Svix HMAC signature (`hash_equals`) in `ClerkController` |
| `POST /api/webhook/backup` | Trigger request | Shared secret header `X-Backup-Secret` (`hash_equals`) in `BackupController` |
| Collection/item queries on owned entities | Doctrine query | `App\Doctrine\CurrentUserExtension` - scopes to `gerant == user`, throws if no user |
| `frontend/src/proxy.ts` | Browser navigation | `clerkMiddleware` + route matchers - redirects unauthenticated users off protected routes |
| nginx (`infra/nginx/*`) | Raw HTTP request | TLS termination, proxy headers - no app-layer filtering |

---

## Auth mechanism - Clerk

**Note:** `.context/feature-specs/2026_05_27_05_27_28-clerk-auth-migration.md` documents the migration from NextAuth+Keycloak to Clerk and is marked `status: done`. The actual code confirms Clerk is what's live: `backend/src/Security/ClerkAuthenticator.php`, `backend/src/Controller/Webhook/ClerkController.php`, `backend/src/Service/ClerkService.php`, `frontend/src/proxy.ts` (`clerkMiddleware`).

- **Backend**: `ClerkAuthenticator` verifies the `Authorization: Bearer <token>` JWT against Clerk's JWKS (`CLERK_JWKS_URI`), cached 1h. Signature and expiry are verified; nothing else about the token is trusted beyond `sub` (Clerk user id) and `email`.
- **Safe identifier**: key on `sub` (mapped to `User.clerkUserId`), never on `email` alone - email can change, `clerkUserId` cannot.
- **Auto-provisioning (JIT)**: `ClerkService::ensureUser()` creates the `User` row and seeds the three default operators on first authenticated request **or** on the `user.created` webhook, whichever arrives first - same idempotent code path both ways (checked by `code` per gérant, not just row count). Do not duplicate this logic anywhere else; extend `ensureUser()` if new per-user setup is needed.
- **Firewall**: `backend/config/packages/security.yaml` - `^/api/webhook` is `security: false` (public, guarded by signature checks inside the controllers instead); `^/api` requires `IS_AUTHENTICATED_FULLY` via `ClerkAuthenticator`. Stateless.
- **Frontend guard**: `frontend/src/proxy.ts` is the single guard - `createRouteMatcher` lists protected route prefixes and redirects unauthenticated users to `/login`; authenticated users hitting `/login` or `/register` are redirected to `/dashboard`. Never re-implement an auth check in a page or layout - extend the matchers in `proxy.ts`.

---

## Data isolation

Every user-owned entity (`Operator`, `Transaction`, `InitialBalance`) must be listed in `App\Doctrine\CurrentUserExtension::SCOPED_ENTITIES` (`backend/src/Doctrine/CurrentUserExtension.php`). This is API Platform's `QueryCollectionExtensionInterface` - it filters every collection query to `gerant == user` and **throws `AccessDeniedException` if no authenticated user is present**, rather than silently returning unfiltered rows. See `symfony.md` § *Data isolation - CurrentUserExtension* for the full wrong/right example.

- **Adding a new money-related or per-gérant entity**: add it to `SCOPED_ENTITIES` in the same PR that creates the entity. An entity left out of this list is readable across all users on any `GetCollection` operation.
- **Item-level operations** (`Get`, `Patch`, `Delete`) are NOT covered by `CurrentUserExtension` (it only implements the collection extension) - they rely on `#[ApiResource]` `security:` attributes instead, e.g. `Operator`'s `new Patch(security: "object.getGerant() == user")`. When adding Patch/Delete/Get operations to a new owned entity, always set this attribute - copy the pattern from `Operator.php`.
- **`Post`/`GetCollection`** on owned entities typically only check `is_granted('ROLE_USER')` and rely on a state processor (e.g. `OperatorStateProcessor`) to auto-set `gerant` from the authenticated user - never trust a `gerant`/`gerantId` field from the request body.

---

## Webhooks

Two public webhook endpoints exist under `^/api/webhook` (firewall `security: false`, `access_control: PUBLIC_ACCESS`):

- **`POST /api/webhook/clerk`** (`ClerkController`): verifies the Svix signature - recomputes HMAC-SHA256 over `{svix-id}.{svix-timestamp}.{body}` using `CLERK_WEBHOOK_SECRET`, compares with `hash_equals`. **Gap**: `svix-timestamp` is read but its age is never checked, so a captured valid payload could in principle be replayed indefinitely - if this needs hardening, reject requests where `svix-timestamp` is more than a few minutes old, matching Svix's own recommendation.
- **`POST /api/webhook/backup`** (`BackupController`): compares `X-Backup-Secret` header against `AWS_S3_BACKUP_WEBHOOK_SECRET` via `hash_equals`. No timestamp/nonce at all - this endpoint only triggers a backup run, so replay risk is low, but it is public and unauthenticated by design; do not widen what it can do without adding stronger auth.
- **Always use `hash_equals` for any secret/signature comparison** - both existing webhooks already do this correctly; never use `===` or `==` for secrets, timing attacks are the reason.
- New webhook controllers go in `backend/src/Controller/Webhook/`, are added to `^/api/webhook` in `security.yaml`, and must follow the same verify-first pattern (return `401 { message }` before touching any business logic).

---

## Secrets and env vars

Per this project's own convention (`global.md` § Project-wide), `.env` files are **committed** and hold real production values; `.env.local` is gitignored and overrides locally. This means `backend/.env` and `frontend/.env` in this repo already contain live secrets (Clerk keys, AWS credentials, webhook secrets, Mercure JWT secret) - never paste their actual values into `.context/`, commit messages, PR descriptions, or chat; reference them by variable name only.

- **Frontend public surface**: only `NEXT_PUBLIC_*`-prefixed vars are baked into the browser bundle (`NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_MERCURE_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`). `CLERK_SECRET_KEY` deliberately has **no** `NEXT_PUBLIC_` prefix and must stay server-only (used in server components / route handlers via `auth()`, never passed to a client component).
- Never add `NEXT_PUBLIC_` to a var that isn't meant to be public - there is no way to un-expose it once it ships in a build.
- `.env.example` must stay current for every var added to `.env` (see `global.md` § Project-wide).

---

## CORS

`backend/config/packages/nelmio_cors.yaml` uses `origin_regex: true` with `allow_origin` driven by `CORS_ALLOW_ORIGIN` (an env-provided regex restricting to `localhost`, `127.0.0.1`, and `cashpoint.madainsight.com`, with optional port). `allow_headers` is limited to `Content-Type, Authorization`. When adding a new frontend origin (staging, a preview domain, etc.), extend the `CORS_ALLOW_ORIGIN` regex in `.env` - do not switch `allow_origin` to `['*']` or loosen the regex to something unbounded.

---

## Error responses

**Backend**: every error response is `{ "message": "..." }` - never `error` or `detail` (see `global.md` § Error Handling and `symfony.md` § Quick Reference). Use correct HTTP status codes: `401` for auth failures (both `ClerkAuthenticator::onAuthenticationFailure` and the two webhook controllers follow this), `403` for ownership violations, `404` for missing resources.

**Frontend**: `frontend/src/lib/api.ts` extracts `data.message ?? data.detail ?? data.error` - the `??` chain exists for resilience against non-conforming responses, but new backend errors should still always ship `message`. Errors must be surfaced via `error` state, never swallowed silently (see `global.md` § Error Handling).

---

## Rate limiting

**Gap**: no `framework.rate_limiter` is configured anywhere under `backend/config/` (only the auto-generated `reference.php` skeleton doc mentions the option - it is not active config). There is currently no rate limiting on login/auth verification calls, the two public webhook endpoints, or any API route. If this becomes a priority, Symfony's `RateLimiter` component is already available via the framework bundle - no new dependency needed (Library Usage ladder, rung 4).

---

## Transport / nginx headers

`infra/nginx/b.cashpoint.madainsight.com` (backend) and `infra/nginx/cashpoint.madainsight.com` (frontend) both terminate TLS and forward the mandatory proxy headers documented in `infra.md` § Known Gotchas (`X-Forwarded-For`, etc. - required because certbot renewal strips them from the `location /` block on every renewal). Neither config currently sets any of the following at the `server` level (not inside `location /`, so certbot's rewrite doesn't wipe them):

- `add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;`
- `add_header X-Content-Type-Options nosniff always;`
- `add_header Referrer-Policy strict-origin-when-cross-origin always;`
- `server_tokens off;`

These are a known gap, not yet applied - if you touch either nginx config, consider adding them, and remember to also update `infra/nginx/setup.sh` and the certbot renewal restore hook described in `infra.md` so a future renewal doesn't silently drop them again.

---

## Frontend guards

- The **only** auth guard is `frontend/src/proxy.ts` (`clerkMiddleware` + `createRouteMatcher`). Never add a redirect-if-unauthenticated check inside a page, layout, or component - extend the matcher lists in `proxy.ts` instead.
- No secrets in `NEXT_PUBLIC_*` vars (see Secrets and env vars above).
- Server-side data fetching that needs the user's identity uses Clerk's `auth()` (server) / `useAuth()` (client) to get the token - never re-derive or cache a session token outside Clerk's own helpers.

---

## Dependencies

See `global.md` § Library Usage for the general new-dependency policy (propose, get explicit validation, vet for CVEs/maintenance). Security-specific: never hand-roll JWT verification, HMAC/signature comparison, or password hashing - `ClerkAuthenticator` already uses `firebase/php-jwt` + `JWK::parseKeySet`, and both webhook controllers use PHP's built-in `hash_equals`/`hash_hmac`. Follow those examples rather than adding a new crypto dependency.

---

## Quick Reference

| You're about to... | Instead |
| --- | --- |
| Add a new per-gérant entity (money, balances, anything owned) | Add it to `CurrentUserExtension::SCOPED_ENTITIES` **and** set `security: "object.getGerant() == user"` on its `Get`/`Patch`/`Delete` operations |
| Trust a `gerant`/`gerantId` field from a POST body | Auto-set it server-side from the authenticated user in a state processor, like `OperatorStateProcessor` |
| Compare a webhook signature or shared secret with `===` | Use `hash_equals` |
| Add a new webhook controller | Put it in `backend/src/Controller/Webhook/`, add its path to `^/api/webhook` in `security.yaml`, verify signature before any business logic, return `401 { message }` on failure |
| Return a backend error without `message` | Always shape errors as `{ "message": "..." }` |
| Add a redirect-if-unauthenticated check in a page/component | Extend the matchers in `frontend/src/proxy.ts` instead |
| Add a new public env var for the frontend | Only prefix it `NEXT_PUBLIC_` if it is genuinely safe to ship in the browser bundle |
| Paste a real secret value into a spec, commit message, or `.context/` file | Reference the variable name only - actual values live in `.env`/`.env.local`, never in docs |
| Widen `CORS_ALLOW_ORIGIN` to `*` for convenience | Add the specific new origin to the existing regex |
