#!/usr/bin/env bash
# Pre-deploy database backup. Retention: 14 days.
set -euo pipefail

BASE="/srv/hoian"
ENV_FILE="${BASE}/shared/migrator.env"

set -a
# shellcheck disable=SC1090
. "${ENV_FILE}"
set +a

mkdir -p "${BASE}/backups"
out="${BASE}/backups/hoian-$(date -u +%Y%m%d-%H%M%S).dump"
pg_dump -Fc "${DATABASE_URL}" -f "${out}"
echo "backup ${out} ($(du -h "${out}" | cut -f1))"
find "${BASE}/backups" -type f -name 'hoian-*.dump' -mtime +14 -delete