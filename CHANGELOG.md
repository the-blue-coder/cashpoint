# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), with one section per day instead of version numbers: every push to `main` ships.

## 2026-12-15

### Changed

- **Frontend is now containerized.** `frontend/Dockerfile` (multi-stage: deps/dev/builder/runner) builds a Next.js standalone production image; `next.config.ts` sets `output: "standalone"`. The three `docker-compose*.yml` files moved from `backend/` to the project root and now orchestrate postgres + redis + backend + frontend together (same Compose project name `cashpoint`, so existing containers/volumes are reused). `infra/deploy.sh` and `infra/first-deploy.sh` deploy the frontend via Docker Compose instead of PM2.

### BREAKING

- **Auth migration from Clerk to self-hosted Keycloak (spec 005).** Clerk is fully removed. The frontend now authenticates via NextAuth (Auth.js v5) with the Keycloak OIDC provider; the backend verifies Keycloak-issued JWTs via JWKS. The existing dev/prod databases must be wiped - users must re-register through the Keycloak-hosted sign-up form at `/{locale}/register`. The `CLERK_*` env vars are replaced by `KEYCLOAK_ISSUER` (backend) and `AUTH_SECRET` / `KEYCLOAK_*` / `AUTH_URL` (frontend).
- **Auth migration from NextAuth + LexikJWT to Clerk.** All sessions are now managed by Clerk's hosted UI. The existing dev/prod databases must be wiped (no user data is migrated). Production users will need to re-register via Clerk.
- **Routes are now locale-prefixed** (`/fr/...`, `/en/...`). Bookmarks to non-prefixed routes such as `/dashboard` or `/login` no longer resolve directly - the `next-intl` middleware now redirects them to the locale-prefixed equivalent.
- **Operators are scoped per gérant.** Each user now sees only their own operators; the new gérant relation is non-null and uniqueness becomes composite `(gerant, code)`. Default Orange Money / MVola / Airtel Money operators are auto-seeded for every new account.
- **Custom auth endpoints removed**: `POST /api/auth/{register,login,google,refresh,forgot-password,reset-password}` are gone. Password reset goes through Clerk's hosted flow.
- **AWS SES + `EmailService` removed.** No more password-reset emails or waitlist notifications - registration is open via Clerk's sign-up.

### Added

#### Backend
- `App\Controller\Webhook\BackupController` exposes `POST /api/webhook/backup` (public, `X-Backup-Secret` header-gated via `hash_equals`). Triggers a `pg_dump`, uploads the SQL file to S3, prunes old backups beyond `AWS_S3_BACKUP_KEEP_LAST`, and returns `{ message, file, deleted }`.
- `App\Service\BackupService` orchestrates the full backup lifecycle: dump → upload → prune. Sends an error email via `EmailService` on `pg_dump` or S3 failure, then re-throws.
- `App\Service\EmailService` re-introduced (removed in spec 003) for backup error notifications. Sends failure alerts to `MAILER_FROM` via `symfony/mailer` + AWS SES; swallows its own exceptions so email failures never mask backup errors.
- `aws/aws-sdk-php`, `symfony/mailer`, `symfony/process` composer dependencies.
- `config/packages/mailer.yaml` Symfony mailer configuration (DSN from `MAILER_DSN`).
- `AWS_S3_BACKUP_WEBHOOK_SECRET` env var (shared secret between n8n and the backend).
- `App\Security\ClerkAuthenticator` verifies Clerk-issued JWTs against the JWKS endpoint (cached for 1h).
- `App\Service\ClerkService` handles `user.created` / `user.updated` / `user.deleted` Clerk webhook events and exposes `ensureUser()` for the on-demand user-creation fallback path. Auto-seeds Orange Money, MVola, Airtel Money on first sign-up.
- `App\Controller\Webhook\ClerkController` exposes `POST /api/webhook/clerk` with Svix signature verification (public, signature-gated).
- `App\Controller\MeController`: `GET /api/me` and `PATCH /api/me` to read and update the current user's profile (id, email, locale).
- `App\State\OperatorStateProcessor`: auto-sets `gerant` on `POST /api/operators`.
- `firebase/php-jwt` dependency for JWKS-based JWT validation.
- New migration `Version20260521000000` for the schema diff (drop password reset tokens, drop `users.password`/`google_id`, add `users.clerk_user_id`, add `operators.gerant_id` + composite unique).

#### Conventions
- `.context/adr/` - persistent decision/context memory for agents (Architecture Decision Records + living context notes), adapted in English from the `adr-context-kit`. `decisions/` is immutable (`proposed` → `accepted` → `superseded`), `context/` is living. No slash command - the read/write protocol in `.context/adr/README.md` runs automatically as part of the mandatory read order. Wired into `ai-workflow-entrypoint.md` (read-before-acting) and `ai-workflow-rules.md` (doc-sync + when to record a decision); `progress-tracker.md`'s "Architecture Decisions" section now points here instead of holding inline prose.

#### Frontend
- `@clerk/nextjs` integration: `<ClerkProvider>` at the locale root, `<SignIn />` and `<SignUp />` on the auth catch-all routes, `<UserButton>` in the dashboard sidebar.
- `proxy.ts` composed of `clerkMiddleware` + `createIntlMiddleware`; protected routes call `auth.protect()`, signed-in users on `/login` / `/register` are redirected to `/{locale}/dashboard`.
- `lib/i18n.ts` exports a typed `routing`, `Link`, `redirect`, `usePathname`, `useRouter` (locale-aware) and the `getRequestConfig` for next-intl.

### Removed

#### Conventions
- `/quick-code` command (`.context/commands/`, `.claude/commands/`, `.opencode/commands/`) - the "Quick-code path" middle tier is merged away; `ai-workflow-entrypoint.md` now only has the "Quick path" (no command) and the "Feature path" (`/spec` → `/dev` → ...).

### Changed

#### Backend
- `User` entity drops `password` / `googleId` / `resetTokens`, gains `clerkUserId` (unique, 255). `getUserIdentifier()` returns `clerkUserId`. `UserRepository::findByClerkUserId()` replaces `findByEmail`.
- `Operator` entity gains a non-null `gerant` ManyToOne with cascade-delete. Uniqueness moves from global `code` to composite `(gerant_id, code)`. All CRUD operations are now scoped to the current gérant via `OperatorStateProcessor` + security expressions.
- Security firewall under `^/api` uses `App\Security\ClerkAuthenticator` (Bearer + JWKS); `^/api/webhook` is public (signature-verified per request).

#### Frontend
- All routes moved under `src/app/[locale]/...`. Root `src/app/layout.tsx` is gone; `src/app/[locale]/layout.tsx` is the effective root with html/body, theme-flash script, `ClerkProvider`, `NextIntlClientProvider`, and `QueryProvider`.
- `lib/api.ts` no longer redirects on 401 nor depends on NextAuth; callers pass the token explicitly. Every consumer hook fetches the token via `useAuth().getToken()` (Clerk).
- `useDashboardLayout` no longer talks to NextAuth, locale syncing is gone (locale lives in the URL).
- Locale toggle now pushes to the locale-prefixed pathname instead of writing a cookie.

### Removed

#### Backend
- `lexik/jwt-authentication-bundle`, `gesdinet/jwt-refresh-token-bundle`, `symfony/amazon-mailer` (composer).
- `App\Controller\AuthController`, `App\Service\EmailService`, `App\Service\PasswordResetService`, `App\Entity\PasswordResetToken`, `App\Repository\PasswordResetTokenRepository`, `App\DataFixtures\OperatorFixtures`.
- `config/packages/lexik_jwt_authentication.yaml`, `config/packages/mailer.yaml`.
- Env vars: `JWT_SECRET_KEY`, `JWT_PUBLIC_KEY`, `JWT_PASSPHRASE`, `JWT_TOKEN_TTL`, `MAILER_DSN`, `MAILER_FROM`, `AWS_SES_*`.

#### Frontend
- `next-auth` dependency, `src/auth.ts`, `src/types/next-auth.d.ts`, `src/store/useAuthStore.ts`, `src/lib/actions.ts`.
- `/{locale}/forgot-password` and `/{locale}/reset-password` routes (Clerk's hosted UI handles this).
- Waitlist flow on `/{locale}/register` - registration is now open via Clerk's sign-up.
- NextAuth env vars: `NEXTAUTH_URL`, `NEXTAUTH_SECRET`.

### Fixed

- Backup failure alerts now reach the owner's mailbox (`BACKUP_ALERT_TO`) instead of being sent back to the project's own sending address.
#### Frontend
- Sidebar nav item labels no longer wrap to 2 lines during the collapse/expand animation
- Dashboard now always renders in the user's saved profile locale after login, regardless of the language selected on the public homepage. Changing the homepage language no longer bleeds into the dashboard.

### Changed

#### Backend
- Renamed `TransactionType` enum cases to English: `RETRAIT` → `WITHDRAWAL`, `DEPOT` → `DEPOSIT`, `TRANSFERT` → `TRANSFER`, `APPROVISIONNEMENT` → `PROVISIONING`, `RETRAIT_PERSONNEL` → `PERSONAL_WITHDRAWAL`
- Updated all enum case references in `Transaction` entity validation logic to use new English names
- Updated `TransactionRepository` array keys and string comparisons to use new English enum values (`getBalanceStats`, `getDateRangeStats`)
- Updated `TransactionService` cash and operator balance key lookups to use new English keys
- Added migration `Version20260508181701` to rename French transaction type values in the database to English (`RETRAIT` → `WITHDRAWAL`, etc.)
- Updated frontend `TTransactionType` and `TDashboardStats` TypeScript types to use English enum values
- Updated transaction Zod schema enum values and validation conditions to use English transaction types
- Updated `useTransactionForm` hook: `showCommission`/`showOperator` conditions and `typeOptions` values to use English enum strings
- Updated `useTransactionFilters` hook: filter type option values to use English enum strings
- Updated `useTransactionTable` type-to-i18n key map to use English enum keys
- Updated `TransactionTable` CSS badge class map keys to use English enum keys
- Updated `useDashboard` initial stats object and switch cases to use English enum strings
- Updated `useBalances` cash and operator balance type comparisons to use English enum strings
- Updated `useStatsCard` type-to-i18n key map to use English enum keys
- Updated `useOperatorStats` default `byType` keys to use English enum values
- Updated `useTransactionsPage` test fixtures and assertions to use English enum strings
- Updated `useBalances` test fixtures to use English enum strings for all transaction types
- Fixed signout redirect to use `window.location.origin` so the callbackUrl is always built from the actual running port, preventing wrong-port redirects when `NEXTAUTH_URL` is misconfigured
- Applied same signout callbackUrl fix to the symfony-nextjs-starter boilerplate
- Fixed operator edit form resetting `isActive` checkbox on background refetch by guarding `populateForm` with a one-time `isPopulated` ref
- Fixed profile locale select snapping back to the old value after submit by invalidating the `["user"]` query on mutation success
- API client now redirects to `/login` on 401 responses instead of surfacing an opaque error, handling expired JWT mid-session
- Applied same 401 redirect fix to the symfony-nextjs-starter boilerplate api.ts
- Added `sendWaitlistNotification` to `EmailService` to email the admin when a new user joins the waitlist
- Added `POST /api/auth/waitlist` endpoint that validates an email and sends the admin a waitlist notification
- Disabled `POST /api/auth/register` (returns 410 Gone) — registration is now invite-only via waitlist
- Added French translations for the waitlist page (`auth.waitlist`) and updated login page register link text to "Rejoindre la liste"
- Added English translations for the waitlist page (`auth.waitlist`) and updated login page register link text to "Join waitlist"
- Replaced `useRegisterPage` with `useWaitlistPage` — the register route now drives a waitlist email-submission flow instead of account creation
- Register page now shows a branded waitlist form with email input and an in-place success state after submission
- Updated login page "No account?" link text from "Create one" to "Join waitlist"
- Added branded favicon (`src/app/icon.svg`) — gradient rounded square with white wallet icon, auto-detected by Next.js App Router

### Added

#### Backend
- JWT refresh token support via `gesdinet/jwt-refresh-token-bundle`: `POST /api/token/refresh` endpoint, `refresh_tokens` DB table, single-use rotation
- `JWT_TOKEN_TTL=900` (15 min access token) and `JWT_REFRESH_TOKEN_TTL=2592000` (30 days refresh token)
- `login` and `register` responses now include `refreshToken`
- New transaction types: `APPROVISIONNEMENT` (cash injection) and `RETRAIT_PERSONNEL` (personal cash withdrawal)
- Commission field on transactions (nullable, required for withdrawals/transfers), operator now optional for personal transaction types
- Database migrations: `Version20260507061314` (commission + nullable operator), `Version20260507062235` (initial_balances table)
- `InitialBalance` entity for tracking starting balances per gerant/operator with API Platform CRUD operations
- `InitialBalanceStateProcessor` auto-sets gerant to current user on POST requests
- `InitialBalanceRepository` with methods to query starting balances by gérant or operator
- `TransactionService` unit tests updated: `getDashboardStats` with date range signature now tests all transaction types (RETRAIT, DEPOT, TRANSFERT, APPROVISIONNEMENT, RETRAIT_PERSONNEL) and per-operator commission tracking; `getCurrentBalances` tests cash and operator balance formulas with/without initial balances
- `useBalances` hook unit tests covering cash balance computation with all 5 transaction types, operator balances with RETRAIT/DEPOT/TRANSFERT logic, defaults to 0 when no initial balance set, isLoading state, and behavior with zero transactions

#### Frontend
- Brand `Logo` component (`src/components/brand/Logo.tsx`) — rounded square mark with a wallet icon over a diagonal gradient blending Orange Money (#FF6600), Mvola (#FFCC00) and Airtel Money (#ED1C24); optional wordmark and `sm` / `md` / `lg` sizes
- Logo placement on homepage header + hero, login page card header, and dashboard sidebar
- i18n keys for Settings navigation and date range filters (both `en.json` and `fr.json`: `nav.settings`, `dashboard.dateRange`)
- Dashboard date range state — reactive month-to-date filter replacing hardcoded today-only view
- `useDashboardDateRangePicker` hook for managing date picker popover state and formatting range labels
- `DashboardDateRangePicker` component — calendar popover with 2-month view, disables future dates
- Dashboard page now displays date range picker in header (next to title) for filtering stats
- Initial balances settings page (`/settings/initial-balance`) with form to set up cash and operator starting balances on first run, read-only display with edit mode for subsequent updates
- `useDashboard` hook enhanced: tracks all 5 transaction types (RETRAIT, DEPOT, TRANSFERT, APPROVISIONNEMENT, RETRAIT_PERSONNEL) with per-operator breakdown for the first 3 and commission tracking for RETRAIT/TRANSFERT; now integrates `useBalances` hook to expose operator and cash balances
- Dashboard redesign — balance cards section (soldes actuels) displays cash and per-operator balances, followed by 5 transaction stat blocks showing totals and per-operator breakdowns for each type; stat blocks for RETRAIT and TRANSFERT include commission tracking
- `BalanceCards` component with `useBalanceCards` hook to display current balances (operator and cash) with loading state
- `TransactionStats` component with `useTransactionStats` hook to display transaction totals and per-operator breakdowns for all 5 transaction types with commission tracking where applicable
- `useSettingsLayout` hook for Settings page navigation (Operators and Profile tabs)
- Settings layout — two-column structure with left sub-nav and right content area
- Settings index page — redirects to first sub-page (/settings/operators)
- Operators list in settings — reuses hook and table from main operators page (/settings/operators)
- `formatAmount` utility (`src/lib/utils/formatAmount.ts`) — formats numeric amounts with French locale (space thousands separator, no decimals)
- Updated `TTransactionType` with new values: `APPROVISIONNEMENT`, `RETRAIT_PERSONNEL`
- `useStatsCard` hook now uses shared `formatAmount` utility; added support for all 5 transaction types with i18n keys for APPROVISIONNEMENT (provisioning) and RETRAIT_PERSONNEL (personalWithdrawal)
- Added `commission` field to `TTransaction` type for tracking fees on withdrawals and transfers
- New operator form page at `/settings/operators/new` for creating operators
- Edit operator page at `/settings/operators/[id]` for updating operators
- Profile settings page at `/settings/profile` for updating user preferences and locale
- `useBalances` hook (`src/app/(dashboard)/dashboard/hooks/useBalances.ts`) — computes cash and operator balances from initial balances and transaction history
- Transaction form schema validation — commission required for withdrawals/transfers, operator required for deposits/withdrawals/transfers, optional for internal transactions
- `useNewTransactionPage` hook now watches transaction type and conditionally shows/hides commission and operator fields based on transaction type; payload sent to API only includes fields relevant to the transaction type
- NewTransaction page component now conditionally renders commission and operator form fields based on transaction type selected
- Transaction table hook: `useTransactionTable` now formats amounts using `formatAmount()` utility, displays commission column with proper formatting, supports all transaction type labels
- Transaction table component now displays commission column (formatted with amount + "Ar" or "—") positioned after amount; added badge colors for new transaction types

### Changed

#### Backend
- `TransactionRepository::getBalanceStats()` added for computing current balances (cash + per-operator totals with commissions)
- `TransactionRepository::getDateRangeStats()` added for dashboard stats over date ranges with type/operator breakdown
- `TransactionService::getDashboardStats()` updated to accept date range (from/to) instead of single date, returns structured data with commission info per type
- `TransactionService::getCurrentBalances()` added to compute real-time cash and operator balances from transactions and initial balances

#### Frontend
- `auth.ts`: NextAuth `jwt` callback now silently refreshes the access token before expiry using the stored refresh token; sets `error: "RefreshAccessTokenError"` when refresh fails
- `useOperatorForm`: `handleBack` and form submission now route to `/settings/operators` instead of `/operators`
- `useOperatorsPage`: `handleNewOperator` now routes to `/settings/operators/new` instead of `/operators/new`
- `proxy.ts`: protected routes redirect to `/login` when session has `RefreshAccessTokenError`
- `useDashboardLayout`: refactored to simplify navigation (removed Operators and Profile from nav, removed locale switcher logic, added Settings link exposure)
- Dashboard sidebar: Logo now links to /dashboard, locale switcher removed, bottom section redesigned with nav-styled Settings link and sign out button

### Fixed

#### Backend
- Transaction POST endpoint now sets `gerant` field to authenticated user via `TransactionStateProcessor` API Platform state processor

#### Frontend
- Login page logo now centers horizontally in the card header (use `justify-items-center` instead of `items-center`)
- Fixed redirect loop when JWT refresh token expires: added `!session.error` check to prevent authenticated users from being redirected to dashboard on login page
- Extended protected routes list in auth proxy to include `/transactions`, `/operators`, `/profile`, `/settings`
- `useOperatorTable`: `editUrl` now correctly routes to `/settings/operators/[id]` (was `/operators/[id]/edit` which didn't exist)
- `/operators` page now redirects to `/settings/operators` (all operator management moved to settings)
- `/operators/new` page now redirects to `/settings/operators/new`
- `/operators/[id]` page now redirects to `/settings/operators/[id]`
- `/profile` page now redirects to `/settings/profile`

## 2026-04-08

### Added

#### Backend
- Symfony 7 + API Platform 3 skeleton with JWT auth (LexikJWT)
- User entity (UUID PK, email, password, googleId, roles, timestamps)
- PasswordResetToken entity (SHA-256 hashed token, expiry, usedAt)
- AuthController: register, Google OAuth, forgot-password, reset-password endpoints
- EmailService: password reset email via AWS SES (HTTP API, us-east-2)
- GoogleAuthService: Google ID token verification against tokeninfo API
- PasswordResetService: token generation, SHA-256 hashing, email dispatch
- MercureService: Mercure JWT generation and event publishing
- Docker setup: dev + prod compose files, multi-stage Dockerfile, nginx, supervisor, entrypoint
- PHPUnit unit tests: PasswordResetServiceTest, GoogleAuthServiceTest

#### Frontend
- Next.js 16 (App Router, src/ layout, TypeScript, Tailwind v4, shadcn/ui)
- NextAuth v5: credentials + Google OAuth providers
- Auth pages: login, register, forgot-password, reset-password (React Hook Form + Zod)
- Dashboard layout with sidebar and `useDashboardLayout` (active nav detection)
- `useAuthStore` (Zustand): user, token, isAuthenticated
- `useUIStore` (Zustand): sidebar, theme
- `lib/api.ts`: fetch wrapper with JWT injection and 401 redirect
- `proxy.ts`: Next.js 16 auth guard (middleware equivalent)
- `useMercure` hook: SSE subscription with Mercure JWT
- Homepage placeholder: hero, features grid, nav, footer
- Jest test setup + unit tests: useAuthStore, useLoginPage
- System font stack (no external font loading)

#### Infrastructure
- `infra/deploy.sh`: git pull + docker compose up + pnpm build + pm2 reload
- `infra/first-deploy.sh`: bootstrap script for initial server setup
- `infra/nginx/cashpoint.madainsight.com`: frontend reverse proxy config
- `infra/nginx/b.cashpoint.madainsight.com`: backend reverse proxy config
- `infra/nginx/setup.sh`: nginx config install + certbot SSL
- `.github/workflows/ci.yml`: PHPUnit + typecheck + Jest on push/PR
- `.github/workflows/deploy.yml`: SSH deploy on push to main
- `.github/dependabot.yml`: monthly updates for npm, composer, actions
- `docs/PRD.md` and `docs/architecture.md`: placeholder templates
