#!/usr/bin/env bash
# Post-release smoke checks against the loopback services.
set -euo pipefail

curl -fsS --max-time 5 http://127.0.0.1:3005/api/health | grep -q '"db":"up"'
curl -fsS --max-time 5 -H 'Host: balebloom.com' http://127.0.0.1/ | grep -q '<div id="root">'
echo "smoke ok"