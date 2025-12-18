#!/bin/bash
set -euo pipefail

# Computes the SPKI hash of cert.pem and launches Chromium so it accepts the self-signed cert.
HASH=$(openssl x509 -pubkey -noout -in cert.pem \
  | openssl pkey -pubin -outform der \
  | openssl dgst -sha256 -binary \
  | base64)

# Prefer 'chromium' command, fall back to 'google-chrome' if available.
if command -v chromium >/dev/null 2>&1; then
  BROWSER=chromium
elif command -v google-chrome >/dev/null 2>&1; then
  BROWSER=google-chrome
else
  echo "Could not find chromium/google-chrome in PATH. Please open https://127.0.0.1:3000 manually."
  exit 1
fi

exec "$BROWSER" --ignore-certificate-errors-spki-list="$HASH" https://127.0.0.1:3000
