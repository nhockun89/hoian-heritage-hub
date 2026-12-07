# VM Deployment — Phase 1 and 2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Serve `balebloom.com` from the Google VM with nginx, a bundled Fastify API under PM2, local PostgreSQL, and GitHub Actions deploys.

**Architecture:** Static Vite build in nginx; same-origin `/api` proxied to `127.0.0.1:3005`; immutable releases under `/srv/hoian`; GitHub runner builds and rsyncs; the VM migrates and swaps `current`.

**Tech Stack:** nginx, Fastify 5, Drizzle ORM, PostgreSQL, PM2, Node 22, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-07-vm-deploy-design.md`

## Global Constraints

- Never apply `00004_rls_policies.sql`; RLS stays off.
- API binds `127.0.0.1:3005`; PostgreSQL listens on loopback only.
- Same-origin `/api`; no `VITE_API_BASE_URL`, no CORS.
- `hoian_app` is least privilege; `hoian_migrator` owns DDL.
- SQL migrations are the source of truth; `schema.ts` must match them.
- Build on GitHub runners; the VM installs no npm packages.

## Review Focus

- A release whose migration fails must leave `current` and PM2 on the previous release.
- A wrong or missing DB credential must return 503 from `/api/health`, not crash-loop silently.
- `places.slug` collisions across categories must not 404 a valid place.
- nginx must not cache `index.html`.
- The deploy key must not be able to sudo.

---

### Task 1: API service and schema drift

**Files:**
- Create: `server/src/db.ts`, `server/src/app.ts`, `server/src/index.ts`, `server/src/routes/health.ts`, `server/src/routes/catalog.ts`, `server/src/limit.ts`
- Create: `tsconfig.server.json`
- Modify: `package.json` (deps `fastify`; devDep `esbuild`; scripts `build:api`, `typecheck:server`)
- Modify: `src/db/schema.ts:67` (unique index `slug`)
- Test: `tests/server/limit.test.ts`, `tests/db/schema.test.ts` (index columns)

**Interfaces:**
- Produces: `buildApp({ db })` Fastify instance; `parseLimit(raw): number` (1..100, default 20); `GET /api/health|categories|tags|places|places/:locationId/:categoryId/:slug`.
- Produces: `server/dist/server.js` (esbuild bundle).

- [ ] **Step 1:** Add a failing test for `parseLimit`: `undefined` → 20, `0` → 1, `101` → 100, `"abc"` → 20.
- [ ] **Step 2:** Run `npx vitest run tests/server/limit.test.ts`; expect failure.
- [ ] **Step 3:** Implement `parseLimit` and the API files; fix the Drizzle unique index to `(location_id, category_id, slug)`.
- [ ] **Step 4:** Extend `tests/db/schema.test.ts` to assert the three index columns.
- [ ] **Step 5:** Run `npm test`, `npm run lint`, `npm run typecheck:server`, `npm run build:api`; expect pass and `server/dist/server.js` created.
- [ ] **Step 6:** Commit.

### Task 2: Deploy system files

**Files:**
- Create: `deploy/system/provision.sh`, `deploy/system/nginx/balebloom.conf`, `deploy/system/ecosystem.config.cjs`, `deploy/system/grants.sql`, `deploy/system/README.md`
- Create: `deploy/bin/migrate.sh`, `deploy/bin/release.sh`, `deploy/bin/backup.sh`, `deploy/bin/smoke.sh`

**Interfaces:**
- `release.sh <sha>` reads `/srv/hoian/shared/*.env`, applies migrations, swaps `current`, reloads PM2, smokes, prunes to 3 releases.
- `migrate.sh` skips `00004`, records name + SHA-256, fails on checksum drift.
- `provision.sh` is idempotent: user, packages, Node 22, PM2, PostgreSQL roles/DB, env files, nginx, cron backup.

- [ ] **Step 1:** Write the files with the paths and commands from the spec.
- [ ] **Step 2:** `bash -n` every script.
- [ ] **Step 3:** Verify `migrate.sh` names the skip explicitly and uses `ON_ERROR_STOP=1`.
- [ ] **Step 4:** Commit.

### Task 3: GitHub Actions

**Files:**
- Create: `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`

**Interfaces:**
- `ci.yml` runs on PR/push: `npm ci`, `test`, `lint`, `build`, `build:api`.
- `deploy.yml` runs on `production` push and `workflow_dispatch`; environment `production`; secrets `SSH_HOST`, `SSH_USER`, `SSH_PRIVATE_KEY`, `SSH_KNOWN_HOSTS`.

- [ ] **Step 1:** Write both workflows.
- [ ] **Step 2:** Check every `run` block is valid bash; no `cancel-in-progress` on production.
- [ ] **Step 3:** Commit and push the branch; open a PR to `production`.
- [ ] **Step 4:** Confirm `ci.yml` passes on the PR.

### Task 4: VM provisioning

- [ ] **Step 1:** Copy `deploy/system` to the VM and run `provision.sh` with `sudo bash`.
- [ ] **Step 2:** Verify: `systemctl is-active nginx postgresql`; `node -v` = v22; `pm2 -v`; `psql` roles exist; env files are 600; nginx root exists.
- [ ] **Step 3:** Add the CI public key to `/home/hoian/.ssh/authorized_keys`; confirm `hoian` cannot sudo.

### Task 5: First release

- [ ] **Step 1:** Merge the PR to `production`; let `deploy.yml` run.
- [ ] **Step 2:** Verify `pm2 ls` shows `hoian-api` online; `/api/health` returns `db: up` on loopback; `https://balebloom.com` serves the page (TLS path settled separately).
- [ ] **Step 3:** Negative DB tests as `hoian_app`: `CREATE TABLE`, ungranted `SELECT`, and `INSERT` all fail.
- [ ] **Step 4:** Run `backup.sh`; confirm a `.dump` file; confirm PM2 survives `pm2 restart`.

### Task 6: TLS

- [ ] **Step 1:** Settle the Cloudflare question: `balebloom.com` resolves to Cloudflare IPs, not the VM.
  - DNS-only (grey cloud) → `certbot --nginx -d balebloom.com -d www.balebloom.com --redirect`.
  - Proxied → install a Cloudflare Origin Certificate and set SSL/TLS to Full (strict).
- [ ] **Step 2:** Verify HTTPS, redirect, renewal dry-run.