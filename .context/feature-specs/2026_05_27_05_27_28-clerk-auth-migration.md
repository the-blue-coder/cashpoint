---
status: done
---

# 003 - Clerk Auth Migration & Per-User Operators

## Goal

Replace the current NextAuth v5 + LexikJWT + custom waitlist stack with Clerk, scope `Operator` (and dependent data) per gérant, and auto-seed every new account with the three default operators (Orange Money, MVola, Airtel Money).

## User Stories

- As a visitor, I can sign up through Clerk's hosted UI (email/password or Google) on `/register` and immediately access the dashboard with my three default operators pre-created.
- As a gérant, I can sign in through Clerk's hosted UI on `/login`; sessions are managed by Clerk, no JWT refresh logic on the frontend.
- As a gérant, I can reset my password through Clerk's built-in flow - the custom `/forgot-password` and `/reset-password` pages are gone.
- As a gérant, when I visit `/settings/operators` I see only my own operators (seeded with Orange Money, MVola, Airtel Money) and can rename, toggle active, or delete them - never see another user's operators.
- As a gérant, I can browse the app in French or English via the locale prefix in the URL (`/fr/...` or `/en/...`) - my preferred locale is persisted on my profile.

## Acceptance Criteria

- [x] `ClerkProvider` wraps the root layout; `@clerk/nextjs` is installed; NextAuth v5 (`next-auth`, `@auth/*`), LexikJWT bundle, `gesdinet/jwt-refresh-token-bundle`, and `PasswordResetToken` entity/repository/migrations are removed.
- [x] All routes live under `src/app/[locale]/...`; locale prefix is enforced by `next-intl` middleware composed with `clerkMiddleware`.
- [x] `/login` renders Clerk's `<SignIn />`, `/register` renders `<SignUp />`, both inside `[[...rest]]` catch-alls under `(auth)`; `/forgot-password` and `/reset-password` routes are deleted.
- [x] `proxy.ts` uses `clerkMiddleware` + `createIntlMiddleware`; `(dashboard)` routes call `auth.protect()`; signed-in users hitting `/login` or `/register` are redirected to `/{locale}/dashboard`.
- [x] `lib/api.ts` injects the Clerk session token (via `auth().getToken()` on server, `useAuth().getToken()` on client) instead of a NextAuth JWT; no refresh logic remains.
- [x] Backend firewall under `^/api` uses `App\Security\ClerkAuthenticator` (Bearer + JWKS verification); `^/api/webhook` is public.
- [x] `User` entity drops `password`, `googleId`, `resetTokens` association; adds `clerkUserId` (unique, length 255). `getUserIdentifier()` returns `clerkUserId`. Locale field is kept.
- [x] `POST /api/webhook/clerk` verifies the Svix signature, then on `user.created` creates a `User` and seeds three `Operator` rows (Orange Money/MVola/Airtel Money) for that user; `user.updated` syncs email; `user.deleted` removes the User (cascades operators, transactions, initial balances).
- [x] `Operator` entity gains a non-null `gerant` ManyToOne to `User`; uniqueness becomes composite `(gerant_id, code)` instead of global `code`; collection GET is filtered to the current user; POST auto-sets `gerant`; PATCH/DELETE require `object.getGerant() == user`.
- [x] Existing dev/prod DBs are wiped (no migration of legacy users) and re-seeded fresh via Clerk webhook on first sign-up.
- [x] All Clerk env vars (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `NEXT_PUBLIC_CLERK_SIGN_IN_URL=/login`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL=/register`, `CLERK_JWKS_URI`, `CLERK_WEBHOOK_SECRET`) are added to `.env`, `.env.example`, and `docker-compose.prod.yml`; obsolete vars (`JWT_*`, `NEXTAUTH_*`, `GOOGLE_*` for OAuth, `AWS_SES_*`, `MAILER_DSN`) are removed.
- [x] `EmailService` is deleted (no more reset-password notification, no more waitlist admin notification); `firebase/php-jwt` is added, `lexik/jwt-authentication-bundle` and `gesdinet/jwt-refresh-token-bundle` are removed.
- [x] CI passes: PHPUnit, frontend typecheck, Jest. CHANGELOG.md gets a `BREAKING` entry describing the migration.

## Data Model

| Entity | Field | Type | Notes |
| --- | --- | --- | --- |
| User | `id` | UUID | unchanged |
| User | `clerkUserId` | string(255) | **new**, unique, becomes `getUserIdentifier()` |
| User | `email` | string(180) | unique, synced from Clerk webhook |
| User | `password` | - | **dropped** |
| User | `googleId` | - | **dropped** |
| User | `roles` | array | kept (all `ROLE_USER`) |
| User | `locale` | string(2) | kept, default `'fr'` (current default) |
| User | `createdAt` / `updatedAt` | DateTimeImmutable | kept |
| Operator | `gerant` | ManyToOne<User> | **new**, NOT NULL, indexed |
| Operator | `code` | string(50) | uniqueness changes: composite `(gerant_id, code)` |
| Operator | `active` | boolean | confirm existence (already present in CRUD spec); keep |
| InitialBalance | - | - | unchanged (already per-gérant) |
| Transaction | - | - | unchanged (already per-gérant) |
| PasswordResetToken | - | - | **entity dropped**, table dropped via migration |

## API Contract

| Method | Route | Request body | Success response | Error responses | Auth |
| --- | --- | --- | --- | --- | --- |
| POST | /api/webhook/clerk | Clerk event payload + Svix headers | `200 { message: "OK" }` | `401 { message: "Invalid signature." }` | public (signature-verified) |
| GET | /api/operators | - | `200 { member: Operator[], totalItems }` filtered to current user | `401 { message }` | Clerk Bearer |
| POST | /api/operators | `{ name: string, code: string, active?: bool }` | `201 Operator` (gerant auto-set) | `400`, `401`, `409 { message }` on duplicate `(gerant, code)` | Clerk Bearer |
| PATCH | /api/operators/{id} | partial Operator (merge-patch) | `200 Operator` | `401`, `403 { message }` if not owner, `404` | Clerk Bearer + owner |
| DELETE | /api/operators/{id} | - | `204` | `401`, `403`, `404` | Clerk Bearer + owner |
| GET | /api/initial-balances | - | `200 { member, totalItems }` filtered to current user (existing) | `401` | Clerk Bearer |
| GET | /api/transactions | - | `200 { member, totalItems }` filtered to current user (existing) | `401` | Clerk Bearer |
| ~~POST~~ | ~~/api/auth/register~~ | - | **endpoint removed** | - | - |
| ~~POST~~ | ~~/api/auth/login~~ | - | **endpoint removed** | - | - |
| ~~POST~~ | ~~/api/auth/google~~ | - | **endpoint removed** | - | - |
| ~~POST~~ | ~~/api/auth/refresh~~ | - | **endpoint removed** | - | - |
| ~~POST~~ | ~~/api/auth/forgot-password~~ | - | **endpoint removed** | - | - |
| ~~POST~~ | ~~/api/auth/reset-password~~ | - | **endpoint removed** | - | - |

## UI / UX

- **Route layout**: every page moves under `src/app/[locale]/`. Root `src/app/layout.tsx` keeps the bare html/body shell; `src/app/[locale]/layout.tsx` wires `ClerkProvider` + `NextIntlClientProvider` + `QueryProvider`.
- **`/{locale}/login`**: `src/app/[locale]/(auth)/login/[[...rest]]/page.tsx` renders `<SignIn />` centered on the page; old `LoginForm`, `useLogin`, NextAuth credentials/Google wiring deleted.
- **`/{locale}/register`**: same structure with `<SignUp />`; old waitlist form, `useWaitlist`, and waitlist EmailService notification deleted.
- **`/{locale}/forgot-password` and `/{locale}/reset-password`**: pages deleted - Clerk's hosted flow handles it inside `<SignIn />`.
- **Public landing (`/{locale}`)**: kept; locale switcher updates `NEXT_LOCALE` cookie AND pushes to `/{newLocale}/...`.
- **Dashboard layout**: `UserButton` from `@clerk/nextjs` replaces the current custom sign-out trigger in the sidebar footer; the displayed name/email comes from Clerk.
- **`/{locale}/settings/operators`**: full CRUD kept, but every operation is implicitly scoped to the current user. After first sign-up a user lands here and already sees Orange Money, MVola, Airtel Money rows.
- **Loading/empty states**: an empty operators list should not be possible right after sign-up (webhook seeded them); if seeding fails (race), keep the existing empty state UI.

## Access & Permissions

- All authenticated users have `ROLE_USER`. No role hierarchy.
- `Operator`, `InitialBalance`, `Transaction` are owner-only: GET collections always return only rows where `gerant == user`; PATCH/DELETE require the same.
- Clerk webhook endpoint (`/api/webhook/clerk`) is public but signature-verified via Svix headers - reject `401` on missing/invalid signature.

## Constraints & Edge Cases

- **Webhook race**: if a logged-in Clerk session arrives before the `user.created` webhook fires, `ClerkAuthenticator` falls back to creating the `User` on demand AND seeding the three default operators. Same code path as the webhook - extract to `ClerkService::ensureUser($clerkUserId, $email)` that idempotently creates User + default operators.
- **Duplicate seeding**: seeding must be idempotent - if the three operators already exist for that user (by code), skip without error.
- **Email update**: Clerk `user.updated` updates `User.email`; we trust Clerk's primary email.
- **User deletion**: Clerk `user.deleted` removes the `User` row; Doctrine cascades to Operator, Transaction, InitialBalance (configure `cascade: ['remove']` or `onDelete: 'CASCADE'` on FKs).
- **JWKS caching**: cache JWKS for 1h (laoka does the same); a key rotation only causes a 1h window of stale validation.
- **No more refresh tokens**: drop `useAuthStore` token state, drop refresh logic in `api.ts`, drop `RefreshAccessTokenError` handling.
- **Locale resolution**: locale comes from the URL prefix; on first sign-in, default locale = browser preference (`accept-language`); user can change it on `/settings/profile`, which updates `User.locale` AND switches the URL prefix.
- **Logout redirect**: `UserButton` `afterSignOutUrl="/{locale}"` brings the user back to the public landing.

## Out of Scope

- Migrating existing prod users (DB will be wiped).
- Multi-tenant / multi-user-per-cashpoint - still single gérant per account.
- Custom Clerk theming beyond default appearance (can be a follow-up).
- Admin panel for managing users (Clerk Dashboard handles this).
- MFA configuration (handled via Clerk Dashboard, no code change needed).

## Analog in Codebase

The closest existing project is `D:\Me\Projects\mine\laoka`. Follow the same patterns:
- Backend: `backend/src/Security/ClerkAuthenticator.php`, `backend/src/Controller/Webhook/ClerkController.php`, `backend/src/Service/ClerkService.php`, `backend/config/packages/security.yaml`.
- Frontend: `frontend/src/proxy.ts` (clerkMiddleware + intl), `frontend/src/app/[locale]/layout.tsx` (ClerkProvider), `frontend/src/app/[locale]/(auth)/login/[[...rest]]/page.tsx` and `register/[[...rest]]/page.tsx`.
- Within cashpoint: `InitialBalance` and `Transaction` already follow the per-gérant pattern (`#[ORM\ManyToOne] private User $gerant;` + `gerant` SearchFilter + state processor that auto-sets `gerant`). Apply the exact same pattern to `Operator`.

## Open Questions

- [ ] Should `User.locale` mirror Clerk `public_metadata.locale` (so locale survives across devices), or stay purely in our DB? Suggested: keep in our DB only, since the locale is also encoded in the URL.
- [ ] Does the `(dashboard)` sidebar `UserButton` need a custom `appearance` config to match the dark mode palette, or do we ship default styling first?

## Implementation Notes

- **Architecture decision reversed**: the existing "No locale prefix in routes" decision (progress-tracker.md → Architecture Decisions) is replaced - update both `progress-tracker.md` and `architecture.md` to reflect locale-prefixed routes.
- **`architecture.md` updates needed**: replace the "NextAuth v5 + LexikJWT" rows in the Stack table with "Clerk"; replace the "Auth and Access Model" section with the Clerk model; replace `src/proxy.ts (NextAuth)` with `src/proxy.ts (clerkMiddleware)` in invariants.
- **`project-overview.md` updates needed**: rewrite the "Authentication" feature section (drop JWT/refresh, drop forgot/reset custom flow, drop waitlist - mention open registration via Clerk).
- **Composer**: remove `lexik/jwt-authentication-bundle`, `gesdinet/jwt-refresh-token-bundle`; add `firebase/php-jwt`. Remove the JWT key generation step from any setup script.
- **pnpm**: remove `next-auth`, `@auth/core` (if present); add `@clerk/nextjs`, `svix` is NOT needed (we verify signature manually like laoka).
- **EmailService removal**: deletes the AWS SES dependency entirely - drop `symfony/amazon-mailer`, `MAILER_DSN`, `AWS_SES_*` env vars, and the `EmailService` class.
- **Seed logic**: encapsulate the "default operators" list in a constant (`OPERATORS_DEFAULTS = [['code' => 'ORANGE', 'name' => 'Orange Money'], ['code' => 'MVOLA', 'name' => 'MVola'], ['code' => 'AIRTEL', 'name' => 'Airtel Money']]`) inside `ClerkService` (or a dedicated `OperatorSeeder` service) so both webhook and authenticator-fallback paths reuse it.
- **Migrations**: a single migration that (a) drops `password_reset_tokens` table, (b) drops `users.password`, `users.google_id`, (c) adds `users.clerk_user_id` unique, (d) adds `operators.gerant_id` NOT NULL FK, (e) drops the global unique on `operators.code` and creates the composite `(gerant_id, code)`. Since dev/prod will be wiped, no data preservation needed - feel free to ship a clean baseline.
- **`useAuthStore`**: likely deleted entirely. Anything in it that's still useful (current user info) is now served by Clerk's `useUser()` hook.
- **next-intl with `[locale]` segment**: switch `lib/i18n.ts` to the prefixed routing variant - `routing` exports `locales`, `defaultLocale`, `localePrefix: 'always'`. Use `Link` and `redirect` from `@/lib/i18n` everywhere instead of `next/link`.
- **CHANGELOG**: this is a breaking change - bump to next major (or 0.x → 0.x+1 if pre-1.0). Document the wipe.
