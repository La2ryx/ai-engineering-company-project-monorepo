# HealthCore — VPS Setup & Deployment Guide

## 📋 Prerequisites

- A VPS running **Ubuntu 22.04** or **Debian 12**
- A domain name pointing to the VPS IP (e.g. `healthcore.com`)
- **Docker Hub** account (free tier is fine)

---

## 1️⃣ First-Time VPS Provisioning

```bash
# SSH into your VPS
ssh root@<your-vps-ip>

# Install Docker Engine + Compose plugin
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# Log out and back in for group changes to take effect
exit
ssh root@<your-vps-ip>

# Verify
docker --version && docker compose version
```

---

## 2️⃣ Clone the Repository

```bash
sudo mkdir -p /opt/healthcore
sudo chown $USER:$USER /opt/healthcore
git clone <your-repo-url> /opt/healthcore
cd /opt/healthcore
```

---

## 3️⃣ Configure Environment

```bash
cp .env.prod.example .env
nano .env   # Fill in your secrets
```

**Required in `.env`:**
| Variable | Description |
|---|---|
| `SECRET_KEY` | Random string for JWT signing (`openssl rand -hex 32`) |
| `DOCKER_USERNAME` | Your Docker Hub username (for pulling images) |

**Leave empty** (defaults to relative path routing via Caddy):
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_INCIDENT_API_URL`
- `NEXT_PUBLIC_INVENTORY_API_URL`
- `NEXT_PUBLIC_TALENT_TRACKER_API_URL`

---

## 4️⃣ Log Into Docker Hub

```bash
docker login
# Enter your Docker Hub username + token/password
```

---

## 5️⃣ Set Up TLS / SSL (HTTPS)

The reverse proxy uses **Caddy**, which automatically obtains and renews
Let's Encrypt / ZeroSSL certificates — no manual Certbot needed.

### Enable HTTPS

1. **Add your domain** to the `Caddyfile` at the repo root.
   Replace `:80` with your domain (e.g. `healthcore.com`).
   Caddy will detect the domain and automatically:
   - Obtain TLS certificates
   - Serve HTTPS on port 443
   - Redirect HTTP → HTTPS
   - Renew certificates automatically

2. **Uncomment port 443** in `docker-compose.deploy.yml`:
```yaml
proxy:
  ports:
    - "80:80"
    - "443:443"   # ← uncomment
```

3. **Restart the stack**:
```bash
docker compose -f docker-compose.deploy.yml up -d
```

> ✅ That's it — no Certbot, no manual renewal, no nginx config editing.
> Caddy handles everything automatically.

### Option B: Self-signed (testing only)

```bash
sudo openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout /etc/ssl/private/healthcore.key \
  -out /etc/ssl/certs/healthcore.crt
```

---

## 6️⃣ Configure DNS

Create **A records** pointing to your VPS IP:

| Type | Name | Value |
|---|---|---|
| A | `@` | `<vps-ip>` |
| A | `www` | `<vps-ip>` |
| A | `app` | `<vps-ip>` |
| A | `api` | `<vps-ip>` |

> ⏳ DNS propagation can take a few minutes.

---

## 7️⃣ First Deploy (Manual)

```bash
cd /opt/healthcore
docker compose -f docker-compose.deploy.yml up -d

# Verify everything is running
docker compose -f docker-compose.deploy.yml ps
```

---

## 8️⃣ Set Up GitHub Secrets

In your GitHub repo → **Settings → Secrets and variables → Actions**, add:

| Secret | Value |
|---|---|
| `DOCKER_USERNAME` | Your Docker Hub username |
| `DOCKER_PASSWORD` | Your Docker Hub token (not your password!) |
| `VPS_HOST` | Your VPS IP address |
| `VPS_USER` | SSH username (e.g. `root` or `ubuntu`) |
| `VPS_SSH_KEY` | **Private SSH key** for VPS access |

### Generate a deploy key:

```bash
# On your local machine (NOT the VPS)
ssh-keygen -t ed25519 -C "github-deploy" -f ~/.ssh/healthcore-deploy

# Add the public key to the VPS
ssh-copy-id -i ~/.ssh/healthcore-deploy.pub root@<vps-ip>

# Add the private key as GitHub secret VPS_SSH_KEY
cat ~/.ssh/healthcore-deploy   # copy this into GitHub
```

---

## 9️⃣ Auto-Deploy (CI/CD)

Once secrets are configured, **every push to `main`** will:

1. **Build** both Docker images with `Dockerfile.prod` (multi-stage, production)
2. **Push** to Docker Hub with `:sha` and `:latest` tags
3. **SSH into the VPS** and run:
   ```bash
   cd /opt/healthcore
   docker compose -f docker-compose.deploy.yml pull
   docker compose -f docker-compose.deploy.yml up -d --remove-orphans
   docker image prune -f
   ```

You can also trigger a deploy manually from GitHub → **Actions → "Build, Push & Deploy" → Run workflow**.

---

## 🔧 Local Development Tools

### docker-compose.override.yml

The repo includes `docker-compose.override.yml` that **auto-loads** when you run `docker compose up` locally.

By default, only the **Caddy proxy** publishes ports (`:80`). All other services
communicate via the internal `app-network`. For local debugging, you can uncomment
the port mappings in the override to access services directly:

```yaml
# Bypass Caddy and hit services directly for debugging
services:
  services:
    ports:
      - "8001:8001"
      - "8002:8002"
  uis:
    ports:
      - "3000:3000"
      - "3001:3001"
```

This lets you hit `http://localhost:8001` directly from your browser or API client.

To **skip** the override (e.g. to test production-like networking):
```bash
docker compose -f docker-compose.yml up
```

### Pre-commit Hooks

The repo ships with `.pre-commit-config.yaml` for automated code quality checks:

```bash
pip install pre-commit
pre-commit install     # installs hooks into .git/hooks/
```

This will automatically:
- **Lint Dockerfiles** with hadolint (both `Dockerfile` and `Dockerfile.prod`)
- **Check YAML/JSON syntax** with prettier
- **Trim trailing whitespace**, enforce trailing newlines
- **Warn on large files** (>500 KB) and **merge conflict markers**

Run on all files manually:
```bash
pre-commit run --all-files
```

---

## 🔧 Useful Commands

```bash
# View logs
docker compose -f docker-compose.deploy.yml logs -f

# Tail specific service
docker compose -f docker-compose.deploy.yml logs -f nginx

# Restart a service
docker compose -f docker-compose.deploy.yml restart uis

# Manual deploy with a specific tag
./scripts/deploy.sh v1.2.3

# Full teardown (keeps volumes)
docker compose -f docker-compose.deploy.yml down

# Full teardown + delete volumes (⚠️ deletes data!)
docker compose -f docker-compose.deploy.yml down -v
```

---

## 🏗️ Architecture Overview

```
                         ┌─────────────────────┐
                         │     Internet         │
                         └──────┬──────────────┘
                                │ :80 / :443
                         ┌──────▼──────────────┐
                         │   nginx (reverse     │
                         │      proxy)          │
                         └──┬────┬────┬────┬───┘
                            │    │    │    │
              ┌─────────────┘    │    │    └──────────────┐
              │                  │    │                   │
     ┌────────▼──────┐   ┌──────▼────▼──┐   ┌───────────▼──┐
     │  Public       │   │  Backoffice  │   │  API Gateway  │
     │  Website      │   │  (Next.js)   │   │  (nginx srv)  │
     │  :3001        │   │  :3000       │   │              │
     └───────────────┘   └──────────────┘   └──┬─────────┬─┘
                                               │         │
                                      ┌────────▼──┐ ┌───▼────────┐
                                      │ Incident  │ │ Supplier   │
                                      │ API       │ │ Directory  │
                                      │ :8001     │ │ API :8002  │
                                      └───────────┘ └────────────┘
```

---

## 🧪 Testing After Deploy

```bash
# Public website
curl -I https://www.healthcore.com

# Backoffice
curl -I https://app.healthcore.com

# API health check
curl https://api.healthcore.com/api/incidents

# Supplier directory
curl https://api.healthcore.com/supplier-api/suppliers

# Auth
curl -X POST https://api.healthcore.com/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"..."}'
```
