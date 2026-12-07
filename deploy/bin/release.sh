#!/usr/bin/env bash
# Install a release: migrate, switch the symlink, reload PM2, smoke, prune.
# Usage: release.sh <sha>
set -euo pipefail

SHA="${1:?release sha required}"
BASE="/srv/hoian"
ROOT="${BASE}/releases/${SHA}"
NODE_BIN="/opt/node-22/bin"

[[ -d "${ROOT}" ]] || { echo "release ${ROOT} missing" >&2; exit 1; }

exec 9>"${BASE}/release.lock"
if ! flock -n 9; then
  echo "another release is running" >&2
  exit 1
fi

previous="$(readlink -f "${BASE}/current" 2>/dev/null || true)"

rollback() {
  echo "release failed; rolling back" >&2
  if [[ -n "${previous}" && -d "${previous}" ]]; then
    ln -sfn "${previous}" "${BASE}/current"
    set -a; # shellcheck disable=SC1091
    . "${BASE}/shared/api.env"; set +a
    env PATH="${NODE_BIN}:${PATH}" PM2_HOME="/home/hoian/.pm2" \
      pm2 delete hoian-api >/dev/null 2>&1 || true
    env PATH="${NODE_BIN}:${PATH}" PM2_HOME="/home/hoian/.pm2" \
      pm2 start "${previous}/deploy/system/ecosystem.config.cjs" --update-env >/dev/null 2>&1 || true
  fi
  exit 1
}

bash "${ROOT}/deploy/bin/backup.sh"
bash "${ROOT}/deploy/bin/migrate.sh"

ln -sfn "${ROOT}" "${BASE}/current"

set -a
# shellcheck disable=SC1091
. "${BASE}/shared/api.env"
set +a
export PATH="${NODE_BIN}:${PATH}"
export PM2_HOME="/home/hoian/.pm2"

pm2 delete hoian-api >/dev/null 2>&1 || true
pm2 start "${ROOT}/deploy/system/ecosystem.config.cjs" --update-env
pm2 save >/dev/null

if ! bash "${ROOT}/deploy/bin/smoke.sh"; then
  rollback
fi

mapfile -t releases < <(ls -1dt "${BASE}"/releases/* 2>/dev/null)
current="$(readlink -f "${BASE}/current")"
others=0
for dir in "${releases[@]}"; do
  [[ "${dir}" == "${current}" ]] && continue
  others=$((others + 1))
  if [[ ${others} -gt 2 ]]; then
    rm -rf "${dir}"
  fi
done

echo "release ${SHA} live"