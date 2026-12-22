# ── Backend Container ──────────────────────────────────────────
# Single image serving both FastAPI apps (incident API, supplier-directory API)
# Build context: .  (repo root — needs access to packages/shared/)

FROM python:3.13-slim

# Install system deps for health check
RUN apt-get update && apt-get install -y --no-install-recommends curl && \
    rm -rf /var/lib/apt/lists/*

# Install uv
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

WORKDIR /app

# Copy requirements for both services and install dependencies
COPY services/api/requirements.txt ./api/requirements.txt
COPY services/supplier-directory-api/requirements.txt ./supplier-directory-api/requirements.txt

RUN cd api && uv pip install --system -r requirements.txt && \
    cd ../supplier-directory-api && uv pip install --system -r requirements.txt

# Copy shared packages first (needed at import time by both services)
COPY packages/shared/ ./packages/shared/

# Copy source code for both services and startup script
COPY services/api/ ./api/
COPY services/supplier-directory-api/ ./supplier-directory-api/
COPY services/start.sh ./start.sh

# Set PYTHONPATH so `packages.shared` is importable from the container's /app
ENV PYTHONPATH=/app

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD curl -sf http://localhost:8001/api/incidents || curl -sf http://localhost:8002/suppliers || exit 1

EXPOSE 8001 8002

CMD ["sh", "./start.sh"]
