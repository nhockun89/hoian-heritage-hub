#!/usr/bin/env bash
# Post-release smoke checks against the loopback services.
set -euo pipefail

health_ok=0
for _ in $(seq 1 40); do
  if curl -fsS --max-time 2 http://127.0.0.1:3005/api/health 2>/dev/null | grep -q '"db":"up"'; then
    health_ok=1
    break
  fi
  sleep 0.25
done
if [[ "${health_ok}" -ne 1 ]]; then
  echo "api health check failed" >&2
  curl -sS --max-time 2 http://127.0.0.1:3005/api/health >&2 || true
  exit 1
fi

curl -fsS --max-time 5 --resolve balebloom.com:443:127.0.0.1 https://balebloom.com/ | grep -q '<div id="root">'
echo "smoke ok"