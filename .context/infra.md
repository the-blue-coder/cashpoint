# Infrastructure & Deployment

## Overview

- **Server**: Contabo VPS, Ubuntu
- **Web server**: nginx + certbot (SSL)
- **Backend**: Docker (PHP-FPM + nginx) - `b.cashpoint.madainsight.com` on port 8003
- **Auth**: Clerk (hosted), no auth container; the backend verifies Clerk JWTs against `CLERK_JWKS_URI`.
- **Frontend**: Docker (Next.js standalone) - `cashpoint.madainsight.com` on port 3006
- **Deploy path**: `/home/www/cashpoint`

## Docker

- `docker-compose.yml` (root) - **local only** - postgres + redis + backend (PHP-FPM + nginx) + frontend (Next.js dev server).
- `docker-compose.override.yml` (root) - local dev overrides (ports, hot reload).
- `docker-compose.prod.yml` (root) - **prod only** - production overrides (env, volumes, restart policies, frontend `runner` build target).
- `backend/Dockerfile` - multi-stage (base/dev/prod), PHP-FPM + nginx + supervisor.
- `frontend/Dockerfile` - multi-stage (base/deps/dev/builder/runner), Next.js standalone output.
- Backend API exposed on **port 8000** locally (http://localhost:8000), frontend on **port 3000** (http://localhost:3000).
- `vendor/` **must** be in `backend/.dockerignore` - never copy Composer dependencies into the build context.
- `node_modules` and `.next` **must** be in `frontend/.dockerignore`.
- `NEXT_PUBLIC_*` vars are baked at **build time** from `frontend/.env` (committed prod values); `frontend/.env.local` is excluded from the Docker build so prod builds stay deterministic.

**Local dev** (from repo root):

```bash
docker compose --env-file ./backend/.env --env-file ./backend/.env.local up
```

**Production** - `infra/deploy.sh` uses both compose files, with `--env-file` for `${VAR}` interpolation
(Compose doesn't read a service's `env_file:` for interpolation):

```bash
docker compose --env-file ./backend/.env -f docker-compose.yml -f docker-compose.prod.yml
```

## Env Variables

- `.env` files are **committed** and hold production values.
- `.env.local` files are **gitignored** and override values for local dev.
- Backend env vars must be declared in **both** `backend/.env` AND `docker-compose.yml`'s (root) `environment:` section (as `${VAR}`).
- After adding a new backend env var → recreate: `docker compose up -d --force-recreate backend`.
- `.env.example` must always be up to date.

## Nginx

- Configs named after the domain:
  - `infra/nginx/cashpoint.madainsight.com` - frontend
  - `infra/nginx/b.cashpoint.madainsight.com` - backend
- Setup script: `infra/nginx/setup.sh` - installs config + runs certbot.

## Deploy Scripts

- `infra/deploy.sh` - triggered via GitHub Actions on push to `main`. Builds new images while the old containers keep serving (no downtime), then `up -d --wait` recreates only the services whose image changed. Migrations run inside the backend container entrypoint.
- `infra/first-deploy.sh` - run **once** on the server to set up the environment (clone repo if not already present, `docker compose up -d --build --wait`); the git clone must be conditional: `[ ! -d ".git" ] && git clone ...`.

### Cutover from PM2 (one-time)

The frontend used to run under PM2 (`cashpoint-frontend` process) on port 3006. Before the first
Docker-based deploy, free the port: `pm2 delete cashpoint-frontend && pm2 save`. The first push
after this cutover runs the *old* `deploy.sh` still on the server (it `git pull`s the new script
but runs the old PM2 logic) - this fails harmlessly; re-run the job ("Re-run jobs" in GitHub
Actions, or `cd /home/www/cashpoint && bash infra/deploy.sh`) to pick up the new script.

## GitHub Actions

- **Secrets**: `CONTABO_HOST`, `CONTABO_USER`, `CONTABO_SSH_PRIVATE_KEY`.
- **Naming convention**: workflow name is `Deploy to Contabo` - never `Deploy on Contabo`. Applies to `name:` (top-level), `jobs.<job>.name:`, and `steps.- name:`.

## Known Gotchas

### Nginx + Certbot - proxy headers stripped on renewal

The certbot renewal config uses `installer = nginx`, which rewrites the `location /` block on every `certbot renew` and strips all `proxy_set_header` directives.

Consequence: `X-Forwarded-For` missing → `$request->getClientIp()` returns the Docker bridge IP (e.g. `172.26.0.1`).

**Always do both on every project:**

1. The backend nginx `location /` block must contain:

   ```nginx
   proxy_http_version 1.1;
   proxy_set_header Host $host;
   proxy_set_header X-Real-IP $remote_addr;
   proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
   proxy_set_header X-Forwarded-Proto $scheme;
   client_max_body_size 20M;
   ```

2. Create `/etc/letsencrypt/renewal-hooks/deploy/restore-nginx-proxy-headers.sh` that re-applies these headers if missing, then reloads nginx.

## Test Commands (reference only - do not run automatically)

**Backend:**

```bash
docker compose --env-file ./backend/.env -f docker-compose.yml -f docker-compose.prod.yml \
  exec -T -e APP_ENV=test -e APP_SECRET=test-secret backend \
  php bin/phpunit tests/Unit --no-coverage
```

**Frontend** (from `frontend/`):

```bash
pnpm lint
pnpm test --ci --passWithNoTests
```
