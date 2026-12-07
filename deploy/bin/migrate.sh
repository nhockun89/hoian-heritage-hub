#!/usr/bin/env bash
# Apply SQL migrations in numeric order, skipping the RLS file.
# Runs inside a release directory as the hoian user.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
ENV_FILE="/srv/hoian/shared/migrator.env"
SKIP_FILE="00004_rls_policies.sql"

set -a
# shellcheck disable=SC1090
. "${ENV_FILE}"
set +a

psql "${DATABASE_URL}" -v ON_ERROR_STOP=1 -q -c \
  "CREATE TABLE IF NOT EXISTS schema_migrations (filename text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())"

shopt -s nullglob
for file in "${ROOT}"/supabase/migrations/*.sql; do
  name="$(basename "${file}")"
  if [[ "${name}" == "${SKIP_FILE}" ]]; then
    echo "skip ${name} (RLS is not used on plain PostgreSQL)"
    continue
  fi

  checksum="$(sha256sum "${file}" | cut -d' ' -f1)"
  applied="$(psql "${DATABASE_URL}" -tA -c \
    "SELECT checksum FROM schema_migrations WHERE filename = '${name}'")"

  if [[ -n "${applied}" ]]; then
    if [[ "${applied}" != "${checksum}" ]]; then
      echo "ERROR: ${name} changed after it was applied" >&2
      exit 1
    fi
    continue
  fi

  echo "apply ${name}"
  psql "${DATABASE_URL}" -v ON_ERROR_STOP=1 -q -1 -f "${file}"
  psql "${DATABASE_URL}" -v ON_ERROR_STOP=1 -q -c \
    "INSERT INTO schema_migrations (filename, checksum) VALUES ('${name}', '${checksum}')"
done

if [[ -f "${ROOT}/deploy/system/grants.sql" ]]; then
  psql "${DATABASE_URL}" -v ON_ERROR_STOP=1 -q -1 -f "${ROOT}/deploy/system/grants.sql"
fi