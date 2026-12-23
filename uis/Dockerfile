# ── UI Container ───────────────────────────────────────────────
# Single image serving both Next.js apps (public-website, backoffice)
# Build context: ./uis

FROM node:22-alpine

# Install wget for health check + create non-root user
RUN apk add --no-cache wget && \
    addgroup --system --gid 1001 appgroup && \
    adduser --system --uid 1001 --ingroup appgroup --no-create-home appuser

WORKDIR /uis

# Copy package files for both apps and install dependencies
COPY public-website/package*.json ./public-website/
COPY backoffice/package*.json ./backoffice/

RUN cd public-website && npm ci && cd ../backoffice && npm ci

# Copy source code for both apps and startup script
COPY public-website/ ./public-website/
COPY backoffice/ ./backoffice/
COPY start.sh ./start.sh

# Health check — verify Next.js is serving HTTP (root page)
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/ || exit 1

EXPOSE 3000 3001

# Switch to non-root user
USER appuser

CMD ["sh", "./start.sh"]
