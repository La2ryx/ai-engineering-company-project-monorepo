# ── UI Container ───────────────────────────────────────────────
# Single image serving both Next.js apps (public-website, backoffice)
# Build context: ./uis

FROM node:22-alpine

WORKDIR /uis

# Copy package files for both apps and install dependencies
COPY public-website/package*.json ./public-website/
COPY backoffice/package*.json ./backoffice/

RUN cd public-website && npm ci && cd ../backoffice && npm ci

# Copy source code for both apps and startup script
COPY public-website/ ./public-website/
COPY backoffice/ ./backoffice/
COPY start.sh ./start.sh

EXPOSE 3000 3001

CMD ["sh", "./start.sh"]
