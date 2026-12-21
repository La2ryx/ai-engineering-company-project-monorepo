# Monorepo Containerization — Docker Dev Environment

> **Status:** ✅ Completed (2026-12-21)
> **Reference:** `README (2).md` — Company Monorepo Containerization Reference Solution
> **Branch:** `feature/company-monorepo-containerization`

## Overview

Full Docker containerization of the monorepo development environment following the reference architecture. Both Next.js frontends run in a single UI container, both FastAPI backends run in a single services container, orchestrated with Docker Compose and reachable by **Docker service names** (not `localhost`).

No existing source code was modified — all 8 files are new additions.

---

## Architecture

```mermaid
flowchart LR
  host[Developer host]
  ui[uis service :3000 :3001]
  api[services FastAPI :8001 :8002]
  host -->|bind mounts| ui
  host -->|bind mounts| api
  ui -->|http://services:8001| api
  ui -->|http://services:8002| api
```

| Service (compose name) | Build context | Host ports                | Apps served                                     | Hot reload           |
| ---------------------- | ------------- | ------------------------- | ----------------------------------------------- | -------------------- |
| `uis`                  | `./uis`       | `3000:3000`, `3001:3001`  | backoffice (:3000), public-website (:3001)      | `next dev` + bind mount |
| `services`             | `./services`  | `8001:8001`, `8002:8002`  | incident API (:8001), supplier-directory API (:8002) | `uvicorn --reload` + bind mount |

Both containers share an explicitly named bridge network `monorepo-dev`.

---

## Files Created

### UI Container (`uis/`)

| File | Purpose |
|------|---------|
| `uis/Dockerfile` | Base `node:22-alpine`. Copies `package*.json` for both apps, runs `npm ci` in each. Copies source. Exposes 3000, 3001. CMD runs `start.sh`. |
| `uis/start.sh` | Starts `public-website` on port 3001 and `backoffice` on port 3000 in background with `wait`. |
| `uis/.dockerignore` | Excludes `node_modules`, `.next`, `out`, `dist`, `build`, `.env*`, `*.log`, `.DS_Store`. |

### Backend Container (`services/`)

| File | Purpose |
|------|---------|
| `services/Dockerfile` | Base `python:3.13-slim`. Copies `uv` binary from `ghcr.io/astral-sh/uv:latest`. Installs requirements for both `api/` and `supplier-directory-api/`. Copies source. Exposes 8001, 8002. CMD runs `start.sh`. |
| `services/start.sh` | Starts incident API on port 8001 and supplier-directory API on port 8002 via `uvicorn --reload`. |
| `services/.dockerignore` | Excludes `__pycache__`, `*.pyc`, `.env*`, `tests/`, `*.log`, `.venv*`, `.DS_Store`. |

### Root Files

| File | Purpose |
|------|---------|
| `docker-compose.yml` | Orchestrates `uis` and `services` services with bind mounts for hot reload, named network `monorepo-dev`, and `env_file: .env`. |
| `.env` | Inter-service URLs using Docker service names (`http://services:8001`, `http://services:8002`). Already gitignored. |

---

## Environment Variables (`.env`)

| Variable | Value (inside Docker) | Used by |
|----------|-----------------------|---------|
| `NEXT_PUBLIC_API_URL` | `http://services:8001` | Next.js backoffice |
| `NEXT_PUBLIC_INCIDENT_API_URL` | `http://services:8001` | Next.js incidents page |
| `NEXT_PUBLIC_TALENT_TRACKER_API_URL` | `http://services:8002` | Next.js talent tracker |
| `NEXT_PUBLIC_INVENTORY_API_URL` | `http://services:8002` | Next.js inventory module |
| `SUPPLIER_API_PROXY_TARGET` | `http://services:8002` | Next.js rewrite proxy |
| `INCIDENT_API_PROXY_TARGET` | `http://services:8001` | Next.js rewrite proxy |
| `API_PROXY_TARGET` | `http://services:8001` | Next.js rewrite proxy |
| `HC_INCIDENT_IDENTITY_API_URL` | `http://services:8002` | Incident API auth |

---

## Key Architectural Decisions

1. **Single UI image** for both Next.js apps reduces compose complexity while keeping separate dev ports (3000 backoffice, 3001 public-website).
2. **Single services image** for both FastAPI apps (incident on 8001, supplier-directory on 8002).
3. **Bind mounts** on both services for instant hot-reload feedback loops on host file edits.
4. **Named bridge network** (`monorepo-dev`) makes service discovery predictable and testable.
5. **Root `.env` + `env_file`** keeps credentials out of versioned YAML and images; `.env` is gitignored.
6. **No secrets** in Dockerfiles or `docker-compose.yml` — only `${VAR}` references.
7. **No existing code modified** — all 8 files are additive with zero changes to source, config, or test files.

---

## Usage

```bash
# Start the full stack from repo root
docker compose up

# Run in detached mode
docker compose up -d

# View running containers
docker compose ps

# Follow logs
docker compose logs -f

# Stop all containers
docker compose down

# Rebuild after Dockerfile changes
docker compose build
```

### Validation Checklist

- [ ] `docker compose up` from repo root starts full platform without extra setup
- [ ] `http://localhost:3000` — Backoffice loads; API calls succeed
- [ ] `http://localhost:3001` — Public website loads
- [ ] `http://localhost:8001/docs` — Incident API Swagger UI
- [ ] `http://localhost:8002/docs` — Supplier directory API Swagger UI
- [ ] Hot reload works on UI and API after host file edits
- [ ] Internal URLs use compose service names (`services`), not `localhost`