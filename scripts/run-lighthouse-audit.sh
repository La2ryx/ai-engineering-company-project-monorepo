#!/bin/sh
# ── Lighthouse Audit Runner ─────────────────────────────────
# Runs Lighthouse against all apps and saves HTML+JSON reports.
# Usage: bash scripts/run-lighthouse-audit.sh

set -e

CHROME_FLAGS="--headless --no-sandbox --disable-gpu --disable-dev-shm-usage"
LH_FLAGS="--chrome-flags=\"$CHROME_FLAGS\" --quiet --preset=desktop"

BASE_URL_STATIC="http://127.0.0.1:4173"
BASE_URL_PW="http://127.0.0.1:3001"
BASE_URL_BO="http://127.0.0.1:3000"

AUDIT_DIR="/workspaces/ai-engineering-company-project-monorepo/audit"
BEFORE_DIR="$AUDIT_DIR/before"
AFTER_DIR="$AUDIT_DIR/after"

mkdir -p "$BEFORE_DIR" "$AFTER_DIR"

run_lighthouse() {
  local url="$1"
  local name="$2"
  local output_dir="$3"
  
  echo "━━━ Running Lighthouse: $name ($url) ━━━"
  
  lighthouse "$url" \
    $LH_FLAGS \
    --output=json \
    --output=html \
    --output-path="$output_dir/$name" \
    2>/dev/null || echo "⚠️  Lighthouse audit failed for $name"
    
  echo "✓ Done: $name"
}

echo "══════════════════════════════════════════════════════════"
echo "  Lighthouse Audit — $(date)"
echo "══════════════════════════════════════════════════════════"
echo ""

# ── Static Website (before fixes - original static site) ──
echo "═══ Static Website (serve dist/) ═══"
run_lighthouse "$BASE_URL_STATIC/" "pw-homepage" "$BEFORE_DIR"
run_lighthouse "$BASE_URL_STATIC/application.html" "pw-enquiry" "$BEFORE_DIR"

# ── Public Website (Next.js - after fixes) ──
echo "═══ Public Website (Next.js) ═══"
run_lighthouse "$BASE_URL_PW/" "pw-homepage" "$AFTER_DIR"
# Note: Next.js app doesn't have an enquiry page; the static site does

# ── Backoffice (Next.js) ═══
echo "═══ Backoffice ═══"
run_lighthouse "$BASE_URL_BO/incidents" "bo-incidents" "$AFTER_DIR"
run_lighthouse "$BASE_URL_BO/incidents/list" "bo-incident-list" "$AFTER_DIR"
run_lighthouse "$BASE_URL_BO/incidents/register" "bo-register" "$AFTER_DIR"
run_lighthouse "$BASE_URL_BO/incidents/summary" "bo-summary" "$AFTER_DIR"
run_lighthouse "$BASE_URL_BO/talent-pipeline-tracker" "bo-talent" "$AFTER_DIR"

echo ""
echo "══════════════════════════════════════════════════════════"
echo "  All audits complete!"
echo "  Reports saved to:"
echo "    Before: $BEFORE_DIR/"
echo "    After:  $AFTER_DIR/"
echo "══════════════════════════════════════════════════════════"
