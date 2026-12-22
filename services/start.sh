#!/bin/sh
# Start both FastAPI apps in the background (dev mode with --reload)

set -e

_PIDS=""

cleanup() {
    echo "Shutting down services..."
    for pid in $_PIDS; do
        kill -TERM "$pid" 2>/dev/null || true
    done
    wait
    exit 0
}

trap cleanup SIGTERM SIGINT

cd /app/api && uvicorn src.app:app --host 0.0.0.0 --port 8001 --reload &
_PIDS="$_PIDS $!"

cd /app/supplier-directory-api && uvicorn src.app:app --host 0.0.0.0 --port 8002 --reload &
_PIDS="$_PIDS $!"

wait
