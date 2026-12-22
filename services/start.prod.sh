#!/bin/sh
# ── Production Startup ─────────────────────────────────────────
# Starts both FastAPI apps WITHOUT --reload flag.
# Handles graceful shutdown via trap for proper signal propagation.

set -e

# Track PIDs of background processes
_PIDS=""

cleanup() {
    echo "Shutting down services..."
    for pid in $_PIDS; do
        kill -TERM "$pid" 2>/dev/null || true
    done
    wait
    echo "All services stopped."
    exit 0
}

trap cleanup SIGTERM SIGINT

cd /app/api && uvicorn src.app:app --host 0.0.0.0 --port 8001 &
_PIDS="$_PIDS $!"

cd /app/supplier-directory-api && uvicorn src.app:app --host 0.0.0.0 --port 8002 &
_PIDS="$_PIDS $!"

wait
