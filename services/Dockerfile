# ── Backend Container ──────────────────────────────────────────
# Single image serving both FastAPI apps (incident API, supplier-directory API)
# Build context: ./services

FROM python:3.13-slim

# Install uv
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

WORKDIR /app

# Copy requirements for both services and install dependencies
COPY api/requirements.txt ./api/requirements.txt
COPY supplier-directory-api/requirements.txt ./supplier-directory-api/requirements.txt

RUN cd api && uv pip install --system -r requirements.txt && \
    cd ../supplier-directory-api && uv pip install --system -r requirements.txt

# Copy source code for both services and startup script
COPY api/ ./api/
COPY supplier-directory-api/ ./supplier-directory-api/
COPY start.sh ./start.sh

EXPOSE 8001 8002

CMD ["sh", "./start.sh"]
