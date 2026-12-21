# Architecture

## Stack

| Layer          | Technology                        | Role                              |
| -------------- | --------------------------------- | --------------------------------- |
| Backend        | Symfony 7 + API Platform 3        | REST API (JSON-LD)                |
| Database       | PostgreSQL + Doctrine ORM         | Persistence                       |
| Async          | Symfony Messenger                 | Background jobs                   |
| Frontend       | Next.js 16 (App Router)           | UI - SSR + client                 |
| Styling        | Tailwind CSS v4 + shadcn/ui       | Design system                     |
| Server state   | TanStack Query v5                 | Fetch, cache, revalidate          |
| Client state   | Zustand                           | Global UI state                   |
| Forms          | React Hook Form + Zod             | Validation + submission           |
| Auth           | Clerk (`@clerk/nextjs`) + JWKS (backend) | Hosted auth, JWT verify     |
| i18n           | next-intl (locale-prefixed)       | Translations + URL routing        |

## Repo Structure

```
/
├── backend/                     - Symfony + API Platform (Docker)
├── frontend/                    - Next.js 16 + pnpm (Docker)
├── infra/                       - deploy script + nginx configs
├── docker-compose.yml           - local: postgres + redis + backend + frontend
├── docker-compose.override.yml  - local dev overrides
├── docker-compose.prod.yml      - prod overrides
└── CHANGELOG.md
```

## Frontend `src/` Tree (mandatory)

Initialize with `src/` (answer **Yes** to `create-next-app`'s "Would you like to use `src/` directory?").

```
src/
├── app/
│   └── [locale]/                # Locale-prefixed route segment (next-intl)
│       ├── (auth)/              # Public route group - Clerk <SignIn /> / <SignUp />
│       │   ├── login/[[...rest]]/page.tsx
│       │   └── register/[[...rest]]/page.tsx
│       ├── (dashboard)/         # Protected route group - sidebar layout (guarded in proxy.ts)
│       │   ├── hooks/
│       │   │   └── use[Layout].ts
│       │   ├── layout.tsx
│       │   └── [section]/
│       │       ├── components/
│       │       │   ├── hooks/
│       │       │   │   └── use[Component].ts
│       │       │   └── [Component].tsx
│       │       ├── hooks/
│       │       │   └── use[Page].ts(x)
│       │       ├── services/
│       │       │   └── [section].ts
│       │       ├── page.tsx             # List
│       │       ├── new/page.tsx         # Create
│       │       └── [id]/page.tsx        # Detail
│       ├── layout.tsx           # Effective root - html/body + SessionProvider + providers
│       └── page.tsx             # Public landing
├── components/
│   ├── ui/                  # shadcn/ui primitives
│   └── [domain]/            # Domain-specific components
├── constants/
│   ├── app.ts               # App-level constants (APP_NAME, MERCURE_URL, etc.)
│   └── [domain].ts          # Domain-specific constants (e.g. operators.ts)
├── hooks/                   # Reusable hooks (client)
├── i18n/
│   ├── en.json              # English translations
│   └── fr.json              # French translations
├── lib/
│   ├── api.ts               # Fetch wrapper - explicit Bearer token in header
│   ├── i18n.ts              # next-intl: routing, navigation (Link, useRouter), getRequestConfig
│   └── utils.ts             # Pure helpers (cn, formatAmount…) - NO utils/ subfolder
├── schemas/                 # Zod schemas + inferred form types
├── services/                # Reusable services (server)
├── store/                   # Zustand stores (useUIStore…)
└── types/
    └── [domain].ts          # One file per domain (e.g. auth.ts, operator.ts, transaction.ts)
```

## Backend `src/` Layout

```
src/
├── Entity/       - Doctrine entities
├── Repository/   - All queries (never in services)
├── Service/      - Business logic (all classes named *Service)
└── ...
```

## Component & Hook Placement

**Hooks** are the logic layer for **Client Components**. **Services** are the equivalent for **Server Components** - they fetch and shape data server-side, never run in the browser.

| Scope                                       | Location                                              |
| ------------------------------------------- | ----------------------------------------------------- |
| Reusable component (multiple pages)         | `src/components/[domain]/[Component].tsx`             |
| Component specific to one page              | `src/app/.../components/[Component].tsx`              |
| Reusable hook (multiple pages)              | `src/hooks/use[Domain].ts`                            |
| Hook specific to one page                   | `src/app/.../hooks/use[PageName].ts`                  |
| Hook specific to a reusable component       | `src/components/[domain]/hooks/use[ComponentName].ts` |
| Hook specific to a colocated page component | `src/app/.../components/hooks/use[ComponentName].ts`  |
| Reusable service (multiple pages)           | `src/services/[domain].ts`                            |
| Service specific to one page               | `src/app/.../services/[section].ts`                   |

## Key Invariants

- The `<main>` landmark lives **only** in route group layouts - never in individual pages or client components.
- The backend defines all API routes - frontend never invents routes.
- All entity IDs are UUIDs (strings) - never cast to number.
- Auth guard lives in `src/proxy.ts` (`clerkMiddleware` + `createIntlMiddleware`) — never implement a custom auth guard.
- All routes are locale-prefixed (`/{locale}/...`); use `Link` / `redirect` / `useRouter` / `usePathname` from `@/lib/i18n`, never from `next/link` or `next/navigation` (except `notFound`).

## System Boundaries

- `backend/` - owns all data, business rules, and API responses.
- `frontend/` - owns all UI; consumes the API; never accesses the DB directly.
- `infra/` - owns deployment scripts and nginx config; no application logic.

## Storage Model

- **PostgreSQL**: all persistent data via Doctrine entities.
- **Money**: stored as integers (cents) - never floats.
- **Timestamps**: `createdAt` / `updatedAt` on all entities via lifecycle callbacks.

## Auth and Access Model

- **Clerk** handles sessions, sign-in, sign-up, and password reset. The frontend uses `@clerk/nextjs`: `ClerkProvider` wraps `src/app/[locale]/layout.tsx`, `/login` and `/register` render Clerk's `<SignIn />` / `<SignUp />`, and client code reads the session through `@/hooks/useAuth` (`getToken()` → `Authorization: Bearer` header in `src/lib/api.ts`). Sign-out is Clerk's `signOut()` from `UserMenu` and the dashboard layout, redirecting to `/{locale}`.
- **Backend** verifies Clerk-issued JWTs in `App\Security\ClerkAuthenticator` using the JWKS at `CLERK_JWKS_URI` (`firebase/php-jwt`, 1h cache) on the stateless `^/api` firewall. The user provider matches by `clerkUserId` (the token's `sub`).
- **JIT provisioning**: `ClerkService::ensureUser()` creates the `User` row and seeds the three default operators on the first authenticated API request or on the Clerk `user.created` webhook (`POST /api/webhook/clerk`, Svix-signed), whichever comes first. The webhook also syncs `user.updated` (email) and `user.deleted`.
- Auth guard in `src/proxy.ts` (`clerkMiddleware` + `createIntlMiddleware`) protects the `(dashboard)` route group (redirect to `/{locale}/login` without a user); signed-in users on `/login` / `/register` are redirected to `/{locale}/dashboard`.
- All users are gérants — no role-based access distinctions at this stage.
- `Operator`, `InitialBalance`, `Transaction` are owner-only: collections always filter to `gerant == user`; PATCH/DELETE check the same.
- **Every user-owned resource MUST be listed in `CurrentUserExtension::OWNED_RESOURCES` and MUST throw `AccessDeniedException` when no authenticated user is present — never `return` silently.** A silent return exposes all rows if a route is ever made public. See `coding-conventions/symfony.md` → _Data isolation — CurrentUserExtension_.

## Project-Specific Invariants

1. [Add invariants here as the project evolves.]
