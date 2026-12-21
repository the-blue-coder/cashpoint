# Cashpoint

## Project Identity

- **App Name**: Cashpoint — `NEXT_PUBLIC_APP_NAME` in `frontend/.env` → `APP_NAME` constant from `src/constants/app.ts`. Import and use everywhere; never hardcode the app name in source files.
- **Backend**: `APP_NAME` in `backend/.env` → `app.name` parameter in `config/services.yaml` → injected as `$appName` into services that need it.

## Overview

Cashpoint is a mobile-money point-of-sale management app for *gérants* (cashpoint managers) in Madagascar. It tracks transactions across Orange Money, MVola, and Airtel Money — deposits, withdrawals, transfers, cash injections, and personal withdrawals — and provides a real-time dashboard of operator and cash balances, commission tracking, and date-range statistics. Account creation is open through the Clerk sign-up form.

## Goals

1. Allow gérants to record and track all mobile-money transactions in one place across all operators.
2. Provide real-time balance tracking per operator and total cash balance, computed from initial balances + transaction history.
3. Support the full transaction lifecycle: commission tracking, operator breakdown, date-range filtering.
4. Stay self-serve — gérants sign up themselves via Clerk; no admin gatekeeping.

## Core User Flow

1. Gérant signs up via `/{locale}/register` (Clerk's `<SignUp />` form).
2. Gérant lands on the dashboard; first authenticated API request triggers JIT provisioning (User row + default operators seeded).
3. Gérant signs in on `/{locale}/login` (Clerk's `<SignIn />` form) and lands on the dashboard.
4. Gérant sets up initial balances for each operator and cash on the settings page.
5. Gérant records daily transactions (deposits, withdrawals, transfers, provisioning, personal withdrawals).
6. Dashboard shows current balances and transaction statistics for the selected date range.

## Features

### Authentication

- Clerk sign-in / sign-up under `/{locale}/login` and `/{locale}/register` (Clerk's `<SignIn />` / `<SignUp />` components).
- Frontend uses `@clerk/nextjs`: `ClerkProvider` in the locale layout, `clerkMiddleware` in `src/proxy.ts` as the route guard, and `@/hooks/useAuth` (wrapper over Clerk's hooks) whose `getToken()` feeds the `Authorization: Bearer` header in `src/lib/api.ts`.
- Backend verifies Clerk-issued JWTs via JWKS in `App\Security\ClerkAuthenticator` (`firebase/php-jwt`, 1h JWKS cache). JWKS URL from `CLERK_JWKS_URI`.
- JIT provisioning: `ClerkService::ensureUser()` creates the `User` row and seeds Orange Money / MVola / Airtel Money operators on the first authenticated API request or on the Clerk `user.created` webhook (`POST /api/webhook/clerk`), whichever comes first.
- Forgot/reset password handled natively by Clerk - no custom endpoints.
- Dashboard sign-out trigger is `UserMenu` (radix dropdown) - calls Clerk's `signOut()` and redirects to `/{locale}`.

### Dashboard

- Balance cards: cash balance + per-operator balances
- Transaction statistics: totals + per-operator breakdown for all 5 transaction types
- Commission tracking for withdrawals and transfers
- Date range picker (defaults to month-to-date)

### Operators

- CRUD for mobile-money operators (name, type, active status), scoped per gérant
- Each new gérant is auto-seeded with Orange Money, MVola, Airtel Money on first sign-up
- Managed under `/{locale}/settings/operators`

### Transactions

- Create / edit transactions with type-dependent fields (commission, operator)
- Types: Withdrawal, Deposit, Transfer, Provisioning (cash injection), Personal Withdrawal
- Table with filters (date range, type, operator)
- Commission column in the transaction table

### Settings

- Operators management (add / edit / toggle active)
- Initial balances setup (cash + per operator — used as the starting point for balance computation)
- Profile (user preferences, locale)

## Scope

### In Scope

- Single-gérant cashpoint management (one user per cashpoint)
- Mobile-money transactions across Orange Money, Mvola, Airtel Money (extensible)
- Real-time balance and stats dashboard
- Bilingual UI: French + English (next-intl, URL-prefixed locale)

### Out of Scope

- Multi-user or multi-cashpoint management
- Public-facing customer portal
- Accounting exports (PDF, Excel)

## Success Criteria

1. A signed-in gérant can record a transaction and immediately see updated balances on the dashboard.
2. The waitlist flow notifies the admin when a new user submits their email.
3. Session handling works seamlessly — gérants stay signed in across sessions via Clerk's session management without manual intervention.
4. All balance computations (cash + per-operator) are correct given the formula: initial balance + deposits − withdrawals − transfers − personal withdrawals + provisioning.

## Domain Language

- **Cashpoint** — a physical mobile-money point of sale operated by a gérant in Madagascar.
- **Operator** — a mobile-money provider (initial set: Orange Money, Mvola, Airtel Money — extensible).
- **Operation / Transaction** — a unit of business activity at a cashpoint.
- **Gérant** — the cashpoint manager; the primary user of the app.
- **Transaction types**: Withdrawal (Retrait), Deposit (Dépôt), Transfer (Transfert), Provisioning (Approvisionnement), Personal Withdrawal (Retrait Personnel).
- **Initial Balance** — the starting balance per operator and cash, set once by the gérant; all balance computations are relative to it.
