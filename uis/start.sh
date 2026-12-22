#!/bin/sh
# Start both Next.js apps in the background (dev mode)

set -e

_PIDS=""

cleanup() {
    echo "Shutting down UI apps..."
    for pid in $_PIDS; do
        kill -TERM "$pid" 2>/dev/null || true
    done
    wait
    exit 0
}

trap cleanup SIGTERM SIGINT

cd /uis/public-website && npm run dev -- -p 3001 &
_PIDS="$_PIDS $!"

cd /uis/backoffice && npm run dev -- -p 3000 &
_PIDS="$_PIDS $!"

wait
