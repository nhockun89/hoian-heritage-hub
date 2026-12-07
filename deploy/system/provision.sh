#!/usr/bin/env bash
# One-time (idempotent) VM provisioning for hoian-heritage-hub.
# Run as root: sudo bash provision.sh
set -euo pipefail

DOMAIN="${DOMAIN:-balebloom.com}"
APP_USER="${APP_USER:-hoian}"
APP_ROOT="/srv/${APP_USER}"
NODE_MAJOR="${NODE_MAJOR:-22}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DEPLOY_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

log() { printf '\n==> %s\n' "$*"; }

log "Packages"
export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y ca-certificates curl git nginx postgresql postgresql-client \
  certbot python3-certbot-nginx ufw rsync xz-utils openssl

log "Node ${NODE_MAJOR} LTS"
NODE_PREFIX="/opt/node-${NODE_MAJOR}"
if [[ ! -x "${NODE_PREFIX}/bin/node" ]]; then
  NODE_FILE="$(curl -fsSL "https://nodejs.org/dist/latest-v${NODE_MAJOR}.x/" \
    | grep -oE "node-v${NODE_MAJOR}\.[0-9.]+-linux-x64\.tar\.xz" | head -1)"
  [[ -n "${NODE_FILE}" ]] || { echo "cannot resolve Node ${NODE_MAJOR} tarball"; exit 1; }
  curl -fsSL "https://nodejs.org/dist/latest-v${NODE_MAJOR}.x/${NODE_FILE}" -o /tmp/node.tar.xz
  rm -rf "${NODE_PREFIX}"
  mkdir -p "${NODE_PREFIX}"
  tar -xJf /tmp/node.tar.xz -C "${NODE_PREFIX}" --strip-components=1
  rm -f /tmp/node.tar.xz
fi
ln -sf "${NODE_PREFIX}/bin/node" /usr/local/bin/node
ln -sf "${NODE_PREFIX}/bin/npm" /usr/local/bin/npm
ln -sf "${NODE_PREFIX}/bin/npx" /usr/local/bin/npx
node -v

log "PM2"
npm install -g pm2 --no-audit --no-fund >/dev/null
ln -sf "${NODE_PREFIX}/bin/pm2" /usr/local/bin/pm2
pm2 -v

log "App user and layout"
if ! id -u "${APP_USER}" >/dev/null 2>&1; then
  useradd --create-home --shell /bin/bash "${APP_USER}"
fi
install -d -m 755 -o "${APP_USER}" -g "${APP_USER}" \
  "${APP_ROOT}" "${APP_ROOT}/releases" "${APP_ROOT}/shared" \
  "${APP_ROOT}/backups" "${APP_ROOT}/logs" "${APP_ROOT}/bin"
grep -q "${NODE_PREFIX}/bin" "/home/${APP_USER}/.profile" 2>/dev/null \
  || echo "export PATH=${NODE_PREFIX}/bin:\$PATH" >> "/home/${APP_USER}/.profile"

log "Database roles and env files"
API_ENV="${APP_ROOT}/shared/api.env"
MIG_ENV="${APP_ROOT}/shared/migrator.env"
if [[ ! -f "${MIG_ENV}" ]]; then
  MIG_PW="$(openssl rand -hex 24)"
  APP_PW="$(openssl rand -hex 24)"
  printf 'DATABASE_URL=postgresql://hoian_migrator:%s@127.0.0.1:5432/hoian_heritage\n' "${MIG_PW}" > "${MIG_ENV}"
  printf 'DATABASE_URL=postgresql://hoian_app:%s@127.0.0.1:5432/hoian_heritage\n' "${APP_PW}" > "${API_ENV}"
else
  MIG_PW="$(sed -n 's#^DATABASE_URL=postgresql://hoian_migrator:\([^@]*\)@.*#\1#p' "${MIG_ENV}")"
  APP_PW="$(sed -n 's#^DATABASE_URL=postgresql://hoian_app:\([^@]*\)@.*#\1#p' "${API_ENV}")"
fi
chown "${APP_USER}:${APP_USER}" "${API_ENV}" "${MIG_ENV}"
chmod 600 "${API_ENV}" "${MIG_ENV}"

sudo -u postgres psql -v ON_ERROR_STOP=1 <<SQL
DO \$\$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'hoian_migrator') THEN
    CREATE ROLE hoian_migrator LOGIN PASSWORD '${MIG_PW}';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'hoian_app') THEN
    CREATE ROLE hoian_app LOGIN PASSWORD '${APP_PW}';
  END IF;
END
\$\$;
ALTER ROLE hoian_migrator PASSWORD '${MIG_PW}';
ALTER ROLE hoian_app PASSWORD '${APP_PW}';
SQL

if ! sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname = 'hoian_heritage'" | grep -q 1; then
  sudo -u postgres createdb -O hoian_migrator hoian_heritage
fi
sudo -u postgres psql -v ON_ERROR_STOP=1 -d hoian_heritage <<'SQL'
GRANT CONNECT ON DATABASE hoian_heritage TO hoian_app;
GRANT USAGE ON SCHEMA public TO hoian_app;
SQL

log "nginx site"
if [[ -f "/etc/letsencrypt/live/${DOMAIN}/fullchain.pem" ]]; then
  NGINX_TEMPLATE="balebloom-tls.conf"
  echo "existing certificate found; installing the TLS config"
else
  NGINX_TEMPLATE="balebloom.conf"
  echo "no certificate yet; installing the HTTP bootstrap"
fi
sed "s/__DOMAIN__/${DOMAIN}/g" "${SCRIPT_DIR}/nginx/${NGINX_TEMPLATE}" \
  > /etc/nginx/sites-available/hoian
ln -sfn /etc/nginx/sites-available/hoian /etc/nginx/sites-enabled/hoian
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl enable --now nginx
systemctl reload nginx

log "Firewall"
ufw allow 'OpenSSH' >/dev/null || true
ufw allow 'Nginx Full' >/dev/null || true
ufw --force enable >/dev/null
ufw status | head -6

log "Backup script and cron"
install -m 750 -o "${APP_USER}" -g "${APP_USER}" \
  "${REPO_DEPLOY_DIR}/bin/backup.sh" "${APP_ROOT}/bin/backup.sh"
printf '0 3 * * * %s %s/bin/backup.sh >> %s/logs/backup.log 2>&1\n' \
  "${APP_USER}" "${APP_ROOT}" "${APP_ROOT}" > /etc/cron.d/hoian-backup
chmod 644 /etc/cron.d/hoian-backup

log "PM2 boot persistence"
env PATH="${NODE_PREFIX}/bin:${PATH}" pm2 startup systemd -u "${APP_USER}" --hp "/home/${APP_USER}" >/dev/null
echo "PM2 startup unit installed for ${APP_USER}"

log "Provision complete"
echo "App root: ${APP_ROOT}"
if [[ "${NGINX_TEMPLATE}" == "balebloom-tls.conf" ]]; then
  echo "Domain:   ${DOMAIN} (HTTPS active; certbot manages renewal)"
else
  echo "Domain:   ${DOMAIN} (HTTP only; run certbot after DNS is settled)"
fi
echo "Next: add the CI public key to /home/${APP_USER}/.ssh/authorized_keys"