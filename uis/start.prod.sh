#!/bin/sh
# ── Production Startup ─────────────────────────────────────────
# Starts both Next.js apps with `next start` (production mode).
# Handles graceful shutdown via trap for proper signal propagation.

set -e

_PIDS=""

cleanup() {
    echo "Shutting down UI apps..."
    for pid in $_PIDS; do
        kill -TERM "$pid" 2>/dev/null || true
    done
    wait
    echo "All UI apps stopped."
    exit 0
}

trap cleanup SIGTERM SIGINT

cd /uis/public-website && npm run start -- -p 3001 &
_PIDS="$_PIDS $!"

cd /uis/backoffice && npm run start -- -p 3000 &
_PIDS="$_PIDS $!"

wait
