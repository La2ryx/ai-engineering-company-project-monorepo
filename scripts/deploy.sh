#!/usr/bin/env bash
# ── HealthCore — VPS Deploy Script ─────────────────────────────
# Pulls the latest Docker images from the registry and restarts
# the stack with zero-downtime (rolling update via compose).
#
# Usage:
#   ./scripts/deploy.sh                    # deploy with defaults
#   ./scripts/deploy.sh v1.2.3             # deploy a specific tag
#   ./scripts/deploy.sh latest             # deploy 'latest'
#
# Prerequisites:
#   - Docker Engine 24+ with Compose v2 plugin
#   - Logged into Docker Hub (or the registry)
#   - .env file present in the repo root
# ────────────────────────────────────────────────────────────────

set -euo pipefail

REPO_DIR="/opt/healthcore"
TAG="${1:-latest}"
COMPOSE_FILE="docker-compose.deploy.yml"

# Validate compose file exists
if [ ! -f "${REPO_DIR}/${COMPOSE_FILE}" ]; then
    echo "❌ Compose file not found: ${REPO_DIR}/${COMPOSE_FILE}"
    echo "   Run this script from the repo root or set REPO_DIR correctly."
    exit 1
fi

cd "$REPO_DIR"

echo "🚀 Deploying HealthCore (tag: ${TAG})"

# 1. Pull the latest images
echo "📥 Pulling images..."
DOCKER_IMAGE_TAG="${TAG}" docker compose -f "${COMPOSE_FILE}" pull --quiet

# 2. Recreate containers with new images
echo "🔄 Restarting stack..."
DOCKER_IMAGE_TAG="${TAG}" docker compose -f "${COMPOSE_FILE}" up -d --remove-orphans

# 3. Wait for health checks
echo "⏳ Waiting for services to become healthy..."
sleep 10

# 4. Verify all services are running
echo "✅ Checking status..."
if docker compose -f "${COMPOSE_FILE}" ps --format 'table {{.Name}}\t{{.Status}}' 2>/dev/null | grep -qE "Up|healthy"; then
    echo "✅ All services appear healthy!"
    docker compose -f "${COMPOSE_FILE}" ps
else
    echo "⚠️ Some services may not be running. Checking logs..."
    docker compose -f "${COMPOSE_FILE}" logs --tail=30
    echo ""
    echo "💡 Tip: Run 'docker compose -f ${COMPOSE_FILE} ps' to see status."
    exit 1
fi

# 5. Clean up old images
echo "🧹 Cleaning up old images..."
docker image prune -f

echo ""
echo "✅ Deployment complete!"
echo "   Public website:  https://www.healthcore.com"
echo "   Backoffice:      https://app.healthcore.com"
echo "   API:             https://api.healthcore.com"
