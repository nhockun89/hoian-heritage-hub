# VM deployment design — balebloom.com

> Status: **proposed — awaiting review.**
> Date: 2026-12-07
> Repo branch: `production` (created from `master`, PR #4 merged at `7b129b1`)

Deploy the Hoi An Heritage Hub to a Google Compute VM with nginx, PM2, and a
local PostgreSQL database, and ship it through GitHub Actions. No Docker.

---

## 1. Goals

- Serve the static Vite build at `https://balebloom.com` through nginx.
- Run the project's own PostgreSQL on the VM, with the schema applied from
  `supabase/migrations/`.
- Run a thin API process under PM2. nginx proxies `/api/` to it. The browser
  calls same-origin relative paths.
- Build and test every change in GitHub Actions. Deploy `production` pushes
  over SSH with atomic releases and a one-command rollback.
- Keep database credentials and SSH material off the client and out of git.

Non-goals for this work:

- Wiring page sections to live data. The page keeps reading
  `src/data/sections/*` until a separate Phase 3.
- Supabase Auth, Storage, or Realtime. They are not used today.
- Admin UI, submission moderation, or write endpoints.
- Multi-region or high availability.

---

## 2. Decisions

| # | Decision | Value |
| - | -------- | ----- |
| 1 | Architecture | A1: nginx static + Fastify API + local PostgreSQL + PM2 |
| 2 | Domain | `balebloom.com` (A record already targets the VM) |
| 3 | Production branch | `production` |
| 4 | API origin | Same origin, `/api`; no `VITE_API_BASE_URL`, no CORS |
| 5 | Database | Plain PostgreSQL on the VM; skip Supabase PostgREST |
| 6 | RLS | Not enabled. `00004_rls_policies.sql` is **never applied** |
| 7 | DB roles | `hoian_migrator` (DDL) and `hoian_app` (least privilege) |
| 8 | Build location | GitHub runner; the VM only unpacks artifacts |
| 9 | API packaging | esbuild single-file bundle; no `node_modules` on the VM |
| 10 | Process manager | PM2 for the API only; nginx serves the static site |
| 11 | TLS | Let's Encrypt via `certbot --nginx` |
| 12 | Deploy user | `hoian`, no sudo, owns `/srv/hoian`, SSH key restricted to CI |

---

## 3. Verified current state

| Fact | Evidence |
| ---- | -------- |
| Static SPA only; no server code | `npm run build` emits `dist/`; no `server/` directory |
| DB is unused by the UI | no component imports `src/db` or `src/lib/supabase` |
| Supabase client is dead code | `src/lib/supabase.ts` reads `process.env.NEXT_PUBLIC_*`, invalid under Vite |
| Migrations are vanilla PostgreSQL | no `auth.*`, storage, or extensions; `gen_random_uuid()` is built-in on PG 13+ |
| RLS file is unusable as authz | policies omit `TO`, so `USING (true)` applies to `PUBLIC` |
| `.env.example` targets localhost | `DATABASE_URL=…@localhost:5432/hoian_heritage_hub` |
| VM | Ubuntu 26.04, 2 vCPU, 7.7 GB RAM, 94 GB free, sudo works, only `git` installed |
| Remote | `github.com/nhockun89/hoian-heritage-hub`, default branch `master` |

---

## 4. Target architecture

```mermaid
flowchart LR
  U[Visitor] -->|443| NG[nginx]
  NG -->|/| DIST[/srv/hoian/current/dist]
  NG -->|/api/| API[Fastify 127.0.0.1:3005]
  API -->|hoian_app| PG[(PostgreSQL 127.0.0.1)]
  PM2[PM2] --- API
  GH[GitHub Actions] -->|rsync + release.sh| REL[/srv/hoian/releases]
  REL --> DIST
  REL --> API
```

Request paths:

- `GET /` and `/assets/*` — nginx reads the current release. SPA fallback
  `try_files $uri /index.html`.
- `/api/*` — nginx proxies to `127.0.0.1:3005`, preserving `Host` and setting
  `X-Forwarded-For` / `X-Forwarded-Proto`.
- PostgreSQL listens on loopback only.

---

## 5. VM layout

```
/srv/hoian/
├── releases/<sha>/            # immutable release
│   ├── dist/                  # Vite output
│   ├── server/server.js       # bundled API
│   ├── supabase/migrations/   # SQL applied by migrate.sh
│   └── deploy/bin/            # migrate.sh, smoke.sh
├── current -> releases/<sha>  # atomic symlink
├── shared/
│   ├── api.env                # 600, hoian: DATABASE_URL (hoian_app)
│   └── migrator.env           # 600, hoian: DATABASE_URL (hoian_migrator)
├── backups/                   # pg_dump, 14 days
└── logs/                      # release + PM2 logs
```

- User `hoian` owns `/srv/hoian`; no sudo.
- Directory mode 755, files 644. nginx (`www-data`) can read `dist/`.
- PM2 home: `/home/hoian/.pm2`.

Provisioning installs: `nginx`, `postgresql`, `postgresql-client`, `certbot`,
`python3-certbot-nginx`, Node 22 LTS, PM2, `ufw`, `curl`, `git`.
GCP VPC ingress allows TCP 22/80/443. Reserve the VM's external IP so a
stop/start cannot break DNS.

---

## 6. Database

### 6.1 Roles

| Role | Login | Grants |
| ---- | ----- | ------ |
| `hoian_migrator` | yes (local only) | owns schema; DDL |
| `hoian_app` | yes (`127.0.0.1/32` scram) | `USAGE` on `public`; `SELECT` on served tables only (Phase 2) |

`pg_hba.conf`: `local` peer for the postgres admin; `host all hoian_* 127.0.0.1/32 scram-sha-256`.
No listen address other than loopback.

### 6.2 Migrations

`deploy/bin/migrate.sh`, run as `hoian` with `migrator.env`:

1. Create `schema_migrations(filename text primary key, checksum text, applied_at timestamptz)`.
2. For each `supabase/migrations/*.sql` in numeric order:
   - Skip `00004_rls_policies.sql` with an explicit message.
   - Skip rows already recorded; fail if a recorded file's checksum changed.
   - Apply in a transaction (`psql -v ON_ERROR_STOP=1 -1 -f`), then record.
3. Never replay seeds: they live in `00002`/`00006` and are recorded once.

**Known drift to fix before applying migrations:** `src/db/schema.ts` declares
`places_location_category_slug_unique` on `(location_id, category_id, published)`,
but `00001_initial_schema.sql` defines it on `(location_id, category_id, slug)`.
Correct the Drizzle index in Phase 2 and add a schema test that pins the three
columns. The SQL file remains the source of truth.

Post-apply grants (idempotent):

```sql
GRANT USAGE ON SCHEMA public TO hoian_app;
GRANT SELECT ON locations, categories, tags, places, place_contents,
  place_media, place_tags, place_media_assignments, contributors,
  local_voices TO hoian_app;
```

Negative tests as `hoian_app`: `CREATE TABLE` fails; `INSERT` into `places`
fails; `SELECT` from `submissions` fails until granted.

### 6.3 Backups

- `pg_dump -Fc` nightly at 03:00 UTC plus before every release.
- Keep 14 days in `/srv/hoian/backups`; fail the release if the pre-deploy dump
  fails.
- Restore recipe documented in `deploy/system/README.md`.

---

## 7. API

`server/` in the repo, bundled by esbuild to `server/server.js`.

| Route | Response |
| ----- | -------- |
| `GET /api/health` | `{ status: "ok", db: "up" }` or 503 with `db: "down"` |
| `GET /api/categories` | category rows ordered by `sort_order` |
| `GET /api/tags` | tag rows |
| `GET /api/places` | published places, newest first, `limit` capped at 100 |
| `GET /api/places/:locationId/:categoryId/:slug` | one published place with contents and media, or 404 |

`places.slug` is unique only within `(location_id, category_id)`
(`places_location_category_slug_unique` in `00001`). A slug-only detail route
would be ambiguous, so the route carries the full key.

Rules:

- Read-only in Phase 2. No auth, no writes.
- Zod validates query params; shared contracts stay in `src/domain`/`src/db`.
- Connection pool size 5; `statement_timeout` 5 s.
- Log JSON to stdout; PM2 captures it.
- API binds `127.0.0.1:3005` only.

Phase 3 (separate approval) adds the frontend data adapter that calls these
relative paths.

---

## 8. nginx

`deploy/system/nginx/balebloom.conf`:

- `server_name balebloom.com;` (add `www` only if its DNS record exists).
- `root /srv/hoian/current/dist;`
- `try_files $uri $uri/ /index.html;`
- `/assets/` → `Cache-Control: public, max-age=31536000, immutable`.
- `index.html` → `Cache-Control: no-cache`.
- `location /api/ { proxy_pass http://127.0.0.1:3005; proxy_set_header Host $http_host; ... }`
- gzip for text, CSS, JS, JSON, SVG.
- `client_max_body_size 2m` until uploads exist.

TLS: `certbot --nginx --non-interactive --agree-tos -d balebloom.com --redirect`
after HTTP works. If Cloudflare fronts the domain, SSL mode must be
**Full (strict)**. Renewal timer verified with
`certbot renew --dry-run --no-random-sleep-on-renew`.

---

## 9. CI/CD

### 9.1 `.github/workflows/ci.yml`

Runs on every pull request and push:

1. `actions/checkout`
2. `actions/setup-node` 22 with npm cache
3. `npm ci`
4. `npm test`
5. `npm run lint`
6. `npm run build`
7. `npm run build:api`

### 9.2 `.github/workflows/deploy.yml`

Runs on `push` to `production` and `workflow_dispatch`; environment
`production`; `concurrency: deploy-production` with `cancel-in-progress: false`.

1. All `ci.yml` steps.
2. Build the release tarball: `dist/`, `server/server.js`,
   `supabase/migrations/`, `deploy/bin/`, `deploy/system/`.
3. SSH with a dedicated key; `rsync` to
   `/srv/hoian/releases/<sha>` (staging name first, then rename).
4. Run `/srv/hoian/releases/<sha>/deploy/bin/release.sh <sha>`:
   - `flock` the release;
   - pre-deploy `pg_dump`;
   - `migrate.sh`;
   - atomic `current` symlink swap;
   - `pm2 startOrReload deploy/system/ecosystem.config.cjs --update-env`;
   - `pm2 save`;
   - smoke check `/` and `/api/health`;
   - on failure: restore previous symlink, reload PM2, exit non-zero;
   - prune to current + 2 previous releases.
5. Post-deploy external check of `https://balebloom.com/` and
   `https://balebloom.com/api/health`.

Secrets (GitHub environment `production`):
`SSH_HOST`, `SSH_USER`, `SSH_PRIVATE_KEY`, `SSH_KNOWN_HOSTS`.

No database credential is stored in GitHub. Migrations read
`/srv/hoian/shared/migrator.env` on the VM.

### 9.3 Deploy key

Generate a new ed25519 key for CI. Add its public half to
`/home/hoian/.ssh/authorized_keys`. `hoian` has no sudo. The provisioning key
stays with the human operator.

---

## 10. Rollback

```bash
ssh hoian@136.85.2.241 '
  ln -sfn /srv/hoian/releases/<previous-sha> /srv/hoian/current &&
  pm2 reload hoian-api --update-env
'
```

Database migrations are forward-only. A release that changes the schema must
be backward-compatible for one release, or restore the pre-release dump.

---

## 11. Security

- Postgres loopback only; separate migrator and app roles.
- API loopback only; the only public surface is nginx.
- Secrets: `/srv/hoian/shared/*.env` mode 600. Never commit or log them.
- CI key can only log in as `hoian`; it cannot sudo.
- The unused Supabase client and `NEXT_PUBLIC_*` variables are removed in
  Phase 3. Until then they are dead code and stay out of the deployment env.
- Do not expose PostgREST or a database port. RLS stays off because no
  untrusted SQL client exists.

---

## 12. Phases and acceptance

### Phase 1 — VM and static site

- Provision user, Node 22, nginx, UFW, GCP firewall; reserve IP.
- Deploy `production` manually once; HTTP serves the homepage on the IP.
- `certbot` issues TLS for `balebloom.com`; HTTP redirects to HTTPS.
- `ci.yml` passes on a pull request.
- **Acceptance:** `https://balebloom.com` serves the built page; a deliberately
  broken commit fails CI and never deploys.

### Phase 2 — PostgreSQL, API, PM2, automated deploy

- Install/configure PostgreSQL; create roles; apply migrations 00001–00003,
  00005, 00006 (skip 00004); seed present.
- Fix the `places` unique-index drift in `src/db/schema.ts` and pin it with a test.
- Grant set applied; negative permission tests pass.
- Nightly + pre-release backups working.
- API routes above deploy under PM2; `/api/health` reports `db: up`.
- `deploy.yml` deploys a `production` push end to end; rollback reassigns the
  symlink.
- **Acceptance:** a docs-only push reaches production with no manual SSH;
  `pm2 ls` shows `hoian-api` online; a kill of the API is restored by PM2;
  reboot restores nginx, PM2 and PostgreSQL.

### Phase 3 — frontend data (separate approval)

- Add a frontend data adapter for `/api/*`; migrate one section first.
- Remove `src/lib/supabase.ts`, `@supabase/supabase-js`, and the
  `NEXT_PUBLIC_*` variables.
- **Acceptance:** a DB row edit appears on the page without a rebuild.

---

## 13. Risks

| Risk | Mitigation |
| ---- | ---------- |
| Ephemeral external IP breaks DNS | Reserve the static IP in GCP before TLS |
| Let's Encrypt HTTP-01 blocked by DNS/proxy | Verify A record resolves to the VM; if Cloudflare, keep port 80 forwarded |
| 2 vCPU is small | Build in CI; VM only unpacks and runs |
| Existing RLS grants PUBLIC writes | Never apply `00004`; explicit skip in the runner |
| Forward-only migrations | Pre-release dump + one-release compatibility rule |
| No UI consumer in Phase 2 | API is exercised by health/smoke; Phase 3 is gated separately |
| GitHub account permissions | Push/PR uses the `cuongnguyendnvn` account that owns repo access |

---

## 14. Open items

1. `www.balebloom.com` — does a DNS record exist? If yes, add it to nginx and certbot; if no, apex only.
2. Is `balebloom.com` behind Cloudflare? If yes, set SSL/TLS to Full (strict).
3. Confirm the CI SSH key will be added to the GitHub environment by the operator.