# cashpoint

Cashpoint — mobile-money cashpoint management app for Madagascar.

A web app for cashpoint *gérants* in Madagascar to track and manage their mobile-money operations across Orange Money, Mvola, and Airtel Money — withdrawals, deposits, and transfers — in one place. Symfony 7 + API Platform backend, Next.js 16 frontend, JWT + Google OAuth, Docker, CI/CD.

## Stack

- **Backend**: Symfony 7, API Platform 3, PostgreSQL, Redis, Symfony Messenger, AWS SES, Mercure
- **Frontend**: Next.js 16, NextAuth v5, TanStack Query v5, Zustand, React Hook Form + Zod, Tailwind v4, shadcn/ui
- **Infra**: Docker (backend + frontend), nginx + certbot, GitHub Actions

## What's included

### Auth
- Email + password registration and login (JWT)
- Google OAuth (NextAuth → Symfony verification)
- Password reset via email (AWS SES, SHA-256 hashed tokens)

### Frontend
- Auth pages: login, register, forgot-password, reset-password
- Dashboard layout with sidebar and active nav detection
- `useAuthStore`, `useUIStore` (Zustand)
- `proxy.ts` auth guard (Next.js 16 middleware equivalent)
- `useMercure` hook for real-time SSE subscriptions
- Homepage placeholder (hero, features, nav, footer)
- Dark mode support with FOUC prevention

### Backend
- JWT firewall + user provider
- API Platform resources with UUID PKs
- Doctrine ORM with lifecycle callbacks (createdAt / updatedAt)
- Symfony Messenger + Redis for async jobs

### Conventions
- Coding conventions split across `.claude/CLAUDE.md` (global), `frontend/CLAUDE.md` (Next.js / React / TS + UI/UX), and `backend/CLAUDE.md` (Symfony / PHP)
- State management patterns (TanStack Query, Zustand, RHF + Zod)
- API contract rules (API Platform, hydra, UUIDs)
- Error handling standards
- Form patterns (loading states, edit spinners, navigation guards)
- UI patterns (DeleteModal, pending rows)

### Infrastructure
- Docker split setup (backend + frontend): `docker-compose.yml` (local) + `docker-compose.override.yml` (local dev overrides) + `docker-compose.prod.yml` (prod overrides)
- `infra/deploy.sh` + `infra/first-deploy.sh`
- nginx configs + certbot setup script
- GitHub Actions: `ci.yml` (PHPUnit + typecheck + Jest) + `deploy.yml` (SSH deploy on push to main)
- Dependabot (npm, composer, actions)

### Tests
- PHPUnit unit tests: `PasswordResetService`, `GoogleAuthService`
- Jest unit tests: `useAuthStore`, `useLoginPage`

## Usage

See [NEW_PROJECT_GUIDELINES.md](./NEW_PROJECT_GUIDELINES.md) for the full checklist when starting a new project from this starter.

## Local development

### Prerequisites

- Docker

### Run everything

```bash
docker compose --env-file ./backend/.env --env-file ./backend/.env.local up
```

`backend/.env.local` (gitignored) overrides `backend/.env` values for local dev.

- Backend API: http://localhost:8000
- Frontend: http://localhost:3000

## AI Development

Coding conventions for Claude Code are split across `.claude/CLAUDE.md` (global rules), `frontend/CLAUDE.md` (Next.js / React / TS + UI/UX), and `backend/CLAUDE.md` (Symfony / PHP).

## Built with

[Claude Code CLI](https://claude.ai/code)
