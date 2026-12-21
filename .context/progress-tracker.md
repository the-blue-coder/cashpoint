# Progress Tracker

Update this file after every meaningful implementation change.

## Current Phase

In Progress

## Current Goal

Stabilization and refinement — no active feature under construction. Recent work: refactoring `formatAmount` utility, Docker Compose v5 compatibility fixes, and signout/redirect improvements.

## Completed

- Symfony 7 + API Platform 3 + LexikJWT backend skeleton
- User entity (UUID PK, email, password, googleId, roles, timestamps)
- Auth endpoints: register, Google OAuth, forgot-password, reset-password
- EmailService: password reset + waitlist admin notification (AWS SES)
- Docker: dev + prod compose files, multi-stage Dockerfile, nginx + supervisor
- Next.js 16 frontend: App Router, TypeScript, Tailwind v4, shadcn/ui
- NextAuth v5: credentials + Google OAuth providers
- Auth pages: login, register (waitlist), forgot-password, reset-password
- JWT refresh token rotation (15-min access / 30-day refresh via gesdinet bundle)
- Dashboard layout with collapsible sidebar and active nav detection
- `useAuthStore` + `useUIStore` (Zustand), dark mode with FOUC prevention
- `lib/api.ts`: fetch wrapper with JWT injection and 401 → `/login` redirect
- `proxy.ts`: auth guard; handles `RefreshAccessTokenError`
- Operator entity: CRUD with API Platform; managed under `/settings/operators`
- Transaction entity: 5 types (Withdrawal, Deposit, Transfer, Provisioning, Personal Withdrawal), commission field, nullable operator
- Transaction form: type-dependent fields (commission + operator visibility), Zod validation
- Transaction table: type badges, commission column, date/type/operator filters
- InitialBalance entity: per-gérant, per-operator starting balances; auto-sets gérant on POST
- `useBalances` hook: computes cash and per-operator real-time balances from initial balances + transaction history
- Dashboard redesign: balance cards (cash + per-operator) + transaction stats (5 types, per-operator breakdown, commission tracking)
- Dashboard date range picker: month-to-date default, 2-month calendar popover
- Settings layout: sub-nav (Operators, Initial Balances, Profile)
- Settings → Initial Balances page: set/edit starting balances with read-only + edit mode
- Settings → Profile page: user preferences and locale
- Waitlist flow: register route drives email-submission; admin notified; `POST /api/auth/register` returns 410 Gone
- Brand `Logo` component: rounded gradient square (Orange/Mvola/Airtel colors) + wallet icon + wordmark
- `icon.svg` favicon: gradient rounded square with white wallet icon
- `formatAmount` utility: French locale formatting (space thousands separator)
- i18n: next-intl with EN + FR translations
- CI: PHPUnit + typecheck + Jest on push/PR (`.github/workflows/ci.yml`)
- CD: SSH deploy on push to `main` (`.github/workflows/deploy.yml`)
- Nginx: frontend + backend reverse proxy configs with certbot renewal hook
- Production deployment: Contabo VPS, cashpoint.madainsight.com + b.cashpoint.madainsight.com
- Sidebar collapse animation text clip: `truncate` on nav label spans prevents 2-line wrap during width transition
- Locale sync: dashboard always uses the user's profile locale; locale selected on public homepage has no effect on the dashboard
- **003 - Clerk Auth Migration & Per-User Operators**: NextAuth+LexikJWT replaced by Clerk; operators scoped per gérant with `CurrentUserExtension`; Orange Money/MVola/Airtel auto-seeded on sign-up; `Operator.active` boolean added
- **004 - Database Backup**: webhook-triggered `pg_dump` → S3 upload + pruning + email on failure; n8n-triggered via `POST /api/webhook/backup`
- **005 - Keycloak Auth Migration**: attempted then reverted — complexity not justified for Cashpoint; Clerk remains the auth provider

## In Progress

- None

## Next Up

- None

## Open Questions

- None currently recorded.

## Architecture Decisions

- Structural decisions (architecture, process, tooling, convention) are recorded
  automatically in `.context/adr/decisions/` - see `.context/adr/README.md`. This
  section only needs a one-line pointer to the relevant decision file, not the full rationale.
- Pre-existing decisions predating the ADR system (kept here for reference, not yet migrated to individual ADR files): locale-prefixed routes enforced by `next-intl` middleware composed with `clerkMiddleware`, with `User.locale` as a return-visit reference and the URL as source of truth; open registration via Clerk's hosted UI (custom waitlist flow and `POST /api/auth/register` removed in spec 003); money stored as integer cents, never floats; Transaction type enum cases in English (`WITHDRAWAL`, `DEPOSIT`, etc.) with French UI labels via i18n; `InitialBalance` as baseline (balance = initialBalance + matching transactions, missing initial balance defaults to 0).

## Session Notes

- Production is live and stable at cashpoint.madainsight.com.
- No pending migrations.
- Last refactors: `formatAmount` consolidation and Docker Compose v5 port override fix.
