# Caddy Reverse Proxy — Production Hardening

> **Status:** ✅ Completed (2026-12-23)
> **Reference:** `README.md` — Company Monorepo Containerization Reference Solution
> **Branch:** `feature/company-monorepo-containerization`
> **Repository:** `docker-compose.yml`, `docker-compose.prod.yml`, `docker-compose.deploy.yml`, `Caddyfile`, `uis/.dockerignore`, `services/.dockerignore`

## Overview

Upgraded the Caddy reverse proxy from a basic HTTP forwarding setup to a production-grade configuration with active health checks, structured logging, server timeouts, and a `/healthz` endpoint. Simultaneously hardened all three Docker Compose files with container security best practices.

---

## Architecture

```
                         Caddy (port 80/443)
                        /        |         \
                       /         |          \
                      /          |           \
            healthcheck:        API:          FE:
            /healthz         /api/*        /backoffice*
            → 200 OK        → services:8001 → uis:3000
                             /supplier-api/*  /_next/*
                             /auth/*          /dashboard*
                             /inventory-api/*  /incidents*
                             /talent-api/*     /suppliers*
                                               /inventory*
                                               /talent-pipeline-tracker*
                                               /account* /login*
                                               /register* /forgot-password*
                                               /reset-password*
                                               catch-all → uis:3001
```

| Service | Caddy route | Backend | Health URI | Health interval |
|---------|------------|---------|------------|-----------------|
| Incident API | `/api/*` | `services:8001` | `/api/incidents` | 30s |
| Supplier API | `/supplier-api/*`, `/auth/*`, `/inventory-api/*`, `/talent-api/*` | `services:8002` | `/suppliers` | 30s |
| Backoffice | `/backoffice*`, `/dashboard*`, `/incidents*`, `/suppliers*`, `/inventory*`, `/talent-pipeline-tracker*`, `/account*`, `/login*`, `/register*`, `/forgot-password*`, `/reset-password*`, `/_next/*` | `uis:3000` | `/login` | 30s |
| Public website | Catch-all | `uis:3001` | `/` | 30s |
| Health endpoint | `/healthz` | — | — | — |

---

## Caddyfile Structure

### Global Options Block

```caddy
{
    # debug
    servers :80 :443 {
        read_timeout  30s
        write_timeout 30s
        idle_timeout  5m
    }
    log {
        output file /data/caddy-access.log {
            roll_size 10mb
            roll_keep 5
        }
    }
}
```

- **Server timeouts**: 30s read/write, 5m idle — prevents slowloris-type attacks and connection leaks
- **Structured file logging**: Rotates at 10MB, keeps 5 files, written to Caddy's persistent data volume
- **`# debug`**: Commented out; uncomment for verbose troubleshooting

### Health Endpoint

```caddy
handle /healthz {
    respond "OK" 200
}
```

- Used by Docker `HEALTHCHECK` on the proxy container
- Returns HTTP 200 with body `"OK"` on any path `/healthz`
- No auth, no backend dependency — purely checks Caddy process health

### Active Health Checks Pattern

Every `reverse_proxy` directive includes:

```caddy
reverse_proxy services:8001 {
    health_uri /api/incidents
    health_interval 30s
    health_timeout 5s
    max_fails 3
}
```

- **`health_uri`**: Endpoint Caddy probes per backend
- **`health_interval 30s`**: Probe every 30 seconds
- **`health_timeout 5s`**: Probe must respond within 5 seconds
- **`max_fails 3`**: After 3 consecutive failures, backend is marked down

### HTTPS Domain Block

Commenting out the `:80` block and uncommenting the domain block activates automatic HTTPS with Let's Encrypt:

```caddy
yourdomain.com, www.yourdomain.com {
    handle /healthz { respond "OK" 200 }
    handle /api/* { reverse_proxy services:8001 { ... } }
    # ... same routing, compact single-line format
    handle { reverse_proxy uis:3001 { ... } }
}
```

---

## Compose File Hardening

### Applied to All Services

| Feature | Effect |
|---------|--------|
| `init: true` | Proper signal handling (SIGTERM forwarding, zombie reaping) |
| `security_opt: no-new-privileges:true` | Prevents privilege escalation via `suid` binaries |
| `cap_drop: ALL` | Removes all Linux capabilities |
| `cap_add: NET_BIND_SERVICE` | Only permits binding to privileged ports (<1024) |

### Per-Service

| Service | `init` | `read_only` | `tmpfs` | HEALTHCHECK |
|---------|--------|-------------|---------|-------------|
| **uis** (base) | ✅ | ❌ | ❌ | ❌ (dev has bind mounts) |
| **uis** (prod) | ✅ | ✅ | ❌ | ❌ (handled by Caddy health checks) |
| **services** (base) | ✅ | ❌ | ❌ | ❌ (dev has bind mounts) |
| **services** (prod) | ✅ | ✅ | `/tmp` | ❌ (handled by Caddy health checks) |
| **proxy** (all) | ✅ | ❌ | ❌ | ✅ `wget http://localhost/healthz` |

### Proxy HEALTHCHECK

```yaml
healthcheck:
  test: ["CMD", "wget", "--no-verbose", "--tries=1", "--spider", "http://localhost/healthz"]
  interval: 30s
  timeout: 10s
  retries: 3
  start_period: 10s
```

- Uses `wget` (available in `caddy:2-alpine` via busybox)
- `--spider` mode — no download, just checks HTTP response
- `--tries=1` — fail fast, don't retry internally
- 10s start period gives Caddy time to initialize before health checks begin

---

## Files Modified

### Rewritten

| File | Changes |
|------|---------|
| `Caddyfile` | Header docs → global options block → `/healthz` endpoint → all `reverse_proxy` directives with health checks → compact HTTPS domain block |
| `docker-compose.yml` | Added `init: true`, `security_opt`, `cap_drop`, `cap_add` to all 3 services; added `healthcheck` to proxy |
| `docker-compose.prod.yml` | Added `init: true` to all 3 overrides; added `read_only: true` to uis and services; added `tmpfs: /tmp` to services |
| `docker-compose.deploy.yml` | Added `init: true` to all 3 services; added `healthcheck` to proxy |

### Verified (no changes needed)

| File | Status |
|------|--------|
| `uis/.dockerignore` | Already comprehensive — node_modules, .next, .env*, __pycache__, etc. |
| `services/.dockerignore` | Already correct — __pycache__, .env*, tests/, .venv* |
| `uis/Dockerfile` | Already has non-root `appuser` |
| `uis/Dockerfile.prod` | Already has non-root `appuser` |
| `services/Dockerfile.prod` | Already has non-root `appuser` + `CMD` + `HEALTHCHECK` |
| `services/start.prod.sh` | Already has `--host 0.0.0.0` + graceful shutdown |
| `uis/start.prod.sh` | Already has `-- -p` flags for port separation |

---

## Key Architectural Decisions

### 1. Caddy Instead of nginx

The initial production deployment used **nginx** (`infra/nginx/nginx.conf`) with subdomain-based routing. Caddy was chosen as the reverse proxy for the Docker Compose stack because:

- **Automatic HTTPS** via Let's Encrypt (zero-config TLS)
- **Native health checks** built into `reverse_proxy` directive
- **Simpler Caddyfile format** vs nginx config
- **Smaller image** (`caddy:2-alpine` ~30MB vs nginx ~40MB)
- **No `nginx -s reload`** needed — Caddy hot-swaps config automatically

### 2. Active Health Checks Over Passive

Caddy supports both active (periodic probes) and passive (circuit-breaker based on request failures) health checks. Active checks were chosen because:

- Backends emit no traffic without user requests
- Passive checks would never detect a down backend during idle periods
- Active probes guarantee Caddy routes around a failed backend within 30s

### 3. Single Network, No Exposed Ports

Following the principle of least exposure:

- **Only proxy has `ports:`** (ports 80/443 mapped to host)
- **All backend services use `expose:` only** (intra-network, never host-accessible)
- **Single `app-network`** bridge keeps all containers on the same Layer-2 segment

### 4. `read_only: true` with `tmpfs`

Production containers run with read-only root filesystem:

- `uis`: Next.js writes to `/tmp` during static generation, so Next.js needs writable `/tmp` → handled by default `tmpfs`
- `services`: FastAPI/TinyDB write to database files → `tmpfs: /tmp` provides writable scratch space
- `proxy`: Caddy writes logs and TLS certs to `/data` and `/config` volumes — already persistent storage

---

## Security Checklist

- [x] **No privileged containers** — `cap_drop: ALL` + `NET_BIND_SERVICE` only
- [x] **No privilege escalation** — `security_opt: no-new-privileges:true`
- [x] **Non-root users** — All production Dockerfiles use `appuser` (uid 1001)
- [x] **Read-only root filesystem** — Production containers (prod.yml)
- [x] **Proper signal handling** — `init: true` across all services
- [x] **No exposed backend ports** — Only proxy maps host ports
- [x] **HEALTHCHECK on proxy** — Docker detects proxy failure and restarts
- [x] **Server timeouts** — Prevents slow reads/writes from tying up connections
- [x] **Backend health probes** — Caddy routes around downed backends
- [x] **Log rotation** — 10MB max, keep 5 files

---

## Usage (applies to all compose variants)

```bash
# Dev — base compose file
docker compose up -d

# Production — base + prod override
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# VPS deploy — standalone (pre-built images from Docker Hub)
docker compose -f docker-compose.deploy.yml up -d

# Check proxy health
docker compose exec proxy wget --spider http://localhost/healthz

# View Caddy logs
docker compose logs proxy

# View access log
docker compose exec proxy cat /data/caddy-access.log
```

### Validation Checklist

- [ ] `docker compose up -d` starts all 3 services
- [ ] `docker compose ps` shows all services as "Up" or "healthy"
- [ ] `curl http://localhost/` returns public website
- [ ] `curl http://localhost/backoffice` returns backoffice login
- [ ] `curl http://localhost/healthz` returns "OK"
- [ ] `curl http://localhost/api/incidents` returns incident API response
- [ ] `curl http://localhost/supplier-api/suppliers` returns supplier directory data
- [ ] `docker compose exec proxy wget --spider http://localhost/healthz` exits 0

---

## Known Limitations

1. **Wget vs curl**: `caddy:2-alpine` includes `wget` from busybox but not `curl`. HEALTHCHECK uses `wget --spider` instead of `curl -f`.
2. **No HTTP/3 yet**: `443/udp` port is commented out in base compose; uncomment for QUIC/HTTP/3 support when domain is configured.
3. **Single network**: All containers on one bridge; for multi-host deployments, consider overlay networks or a service mesh.
4. **No rate limiting**: Caddy has no built-in rate limiting module; consider adding a WAF (Cloudflare, ModSecurity) for public endpoints.