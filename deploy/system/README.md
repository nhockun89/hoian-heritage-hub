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

The zone currently resolves to Cloudflare. Settle one path first:

- **DNS-only:** set both records to grey cloud, wait for `dig +short
  balebloom.com` to return `136.85.2.241`, then:
  `sudo certbot --nginx -d balebloom.com -d www.balebloom.com --redirect`
- **Proxied:** install a Cloudflare Origin Certificate in nginx and set SSL/TLS
  to Full (strict). Do not use certbot HTTP-01 through a proxy that redirects
  port 80.

## Checks

```bash
ssh hoian@136.85.2.241 'pm2 ls; curl -s http://127.0.0.1:3005/api/health'
ssh hoian@136.85.2.241 'psql "$(sed -n "s/^DATABASE_URL=//p" /srv/hoian/shared/migrator.env)" -c "\dt"'
```

Negative database checks as `hoian_app` must fail: `CREATE TABLE`, `INSERT`
into an ungranted table, and `SELECT` from `submissions`.