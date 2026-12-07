# Deployment runbook

Target: `balebloom.com` on the Google Compute VM (`136.85.2.241`), Ubuntu 26.04.
Design: `docs/superpowers/specs/2026-12-07-vm-deploy-design.md`.

## Layout

```
/srv/hoian/{releases/<sha>,current,shared,backups,logs,bin}
```

- `shared/api.env` — `hoian_app` connection string (600).
- `shared/migrator.env` — `hoian_migrator` connection string (600).
- `current` — symlink to the live release.

## Provision (once, as root)

```bash
scp -r deploy /tmp/hoian-bootstrap   # from the repo root
ssh cuongnguyen.dn@136.85.2.241 'sudo bash /tmp/hoian-bootstrap/deploy/system/provision.sh'
```

The script is idempotent. It installs Node 22, nginx, PostgreSQL, PM2, certbot,
creates the app user and roles, writes env files, installs the nginx site and
the backup cron, and enables the PM2 systemd unit.

## Add the CI key

```bash
sudo -u hoian mkdir -p /home/hoian/.ssh
sudo -u hoian sh -c 'cat >> /home/hoian/.ssh/authorized_keys' < ci_key.pub
sudo chmod 700 /home/hoian/.ssh && sudo chmod 600 /home/hoian/.ssh/authorized_keys
```

`hoian` has no sudo and only needs SSH for rsync and `release.sh`.

## Deploy

Push to `production` (or run the workflow manually). The workflow:

1. runs tests, lint, frontend build, API bundle;
2. rsyncs `dist/`, `server/server.js`, migrations, and deploy files to
   `/srv/hoian/releases/<sha>`;
3. runs `deploy/bin/release.sh <sha>`.

`release.sh` holds a flock, dumps the DB, applies migrations (skipping
`00004`), switches `current`, reloads PM2, smoke-checks, and prunes to the
current plus two previous releases.

## Rollback

```bash
ssh hoian@136.85.2.241 '
  ln -sfn /srv/hoian/releases/<previous-sha> /srv/hoian/current &&
  pm2 reload hoian-api --update-env
'
```

Migrations are forward-only. Restore the pre-release dump if a schema change
must be undone:

```bash
pg_restore --clean --if-exists -d "$DATABASE_URL" /srv/hoian/backups/<file>.dump
```

## TLS

Verified 2026-12-07: the zone is Cloudflare-proxied, but port 80 forwards to
the origin, so `certbot --nginx` succeeded over HTTP-01:

```bash
sudo certbot --nginx --non-interactive --agree-tos --no-eff-email \
  -m admin@balebloom.com --redirect \
  -d balebloom.com -d www.balebloom.com
```

Result: Let's Encrypt cert for both names, HTTP → HTTPS redirect, renewal
timer active. Cloudflare can stay proxied; its SSL mode must be **Full** or
**Full (strict)** so it accepts the origin certificate.

**Reprovision behavior:** `provision.sh` installs the HTTP bootstrap only when
no certificate exists. If `/etc/letsencrypt/live/<domain>/fullchain.pem` is
present, it installs `nginx/balebloom-tls.conf` instead, so re-provisioning
keeps HTTPS. Do not delete `/etc/letsencrypt`.

## Verified live state (2026-12-07)

- `https://balebloom.com` serves the Vite build through nginx.
- `/api/health` → `{"status":"ok","db":"up"}`.
- `/api/categories` → 7 rows; `/api/tags` → 11; `/api/places` → 0 (schema and
  seed only, no published places yet).
- PostgreSQL 18 on loopback; migrations applied once; `00004` skipped.
- Negative checks as `hoian_app`: `CREATE TABLE` → permission denied;
  `INSERT INTO places` → permission denied; `SELECT FROM submissions` →
  permission denied.
- PM2 `hoian-api` online, `pm2-hoian` systemd unit enabled.
- Nightly backup cron installed; pre-release dumps present.
- Releases: first manual success `90bee1ee1b`; first GitHub Actions deploy
  `0ec72051f7`; current `4d487b09d7` (docs/CI preflight).

## GitHub Actions secrets

Installed and verified on 2026-12-07. The workflow uses repository-level
secrets, not environment-scoped ones (creating an environment returned 403 for
a non-admin token; setting repository secrets worked). Reinstall or rotate
them with:

```bash
deploy/setup-github-secrets.sh
```

`hoian` accepts the CI public key (`~/.ssh/hoian_ci_ed25519.pub` on the
operator machine) and has no sudo. After the secrets exist, a push to
`production` runs the deploy workflow unaided.

## Checks

```bash
ssh hoian@136.85.2.241 'pm2 ls; curl -s http://127.0.0.1:3005/api/health'
ssh hoian@136.85.2.241 'psql "$(sed -n "s/^DATABASE_URL=//p" /srv/hoian/shared/migrator.env)" -c "\dt"'
```

Negative database checks as `hoian_app` must fail: `CREATE TABLE`, `INSERT`
into an ungranted table, and `SELECT` from `submissions`.