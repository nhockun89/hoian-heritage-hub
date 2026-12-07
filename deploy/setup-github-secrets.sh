#!/usr/bin/env bash
# Run as a repository admin to install the deploy secrets.
# Usage: setup-github-secrets.sh [vm-host] [ci-private-key]
set -euo pipefail

REPO="${REPO:-nhockun89/hoian-heritage-hub}"
VM_HOST="${1:-136.85.2.241}"
KEY="${2:-${HOME}/.ssh/hoian_ci_ed25519}"

[[ -f "${KEY}" ]] || { echo "missing private key: ${KEY}" >&2; exit 1; }

gh secret set SSH_HOST --repo "${REPO}" --body "${VM_HOST}"
gh secret set SSH_USER --repo "${REPO}" --body "hoian"
gh secret set SSH_PRIVATE_KEY --repo "${REPO}" < "${KEY}"
ssh-keyscan -t ed25519 "${VM_HOST}" 2>/dev/null \
  | gh secret set SSH_KNOWN_HOSTS --repo "${REPO}"

gh secret list --repo "${REPO}"