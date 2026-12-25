#!/bin/bash
# ── Full Lighthouse Audit Runner ──────────────────────────
# Runs Lighthouse against all pages and extracts scores + screenshots.
# Usage: bash scripts/run-full-audit.sh

set -e

CHROME_FLAGS="--headless --no-sandbox --disable-gpu --disable-dev-shm-usage"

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
    --chrome-flags="$CHROME_FLAGS" \
    --output=json \
    --output=html \
    --output-path="$output_dir/$name" \
    --quiet 2>/dev/null || echo "⚠️  Audit failed for $name"
    
  echo "✓ Done: $name"
  echo ""
}

extract_scores() {
  local json_file="$1"
  if [ ! -f "$json_file" ]; then
    echo "  ⚠️  No report found"
    return
  fi
  python3 -c "
import json
with open('$json_file') as f:
    data = json.load(f)
cats = data.get('categories', {})
audits = data.get('audits', {})
print('  Performance:  ' + str(int(cats.get('performance', {}).get('score', 0) * 100)))
print('  Accessibility: ' + str(int(cats.get('accessibility', {}).get('score', 0) * 100)))
print('  Best Practices: ' + str(int(cats.get('best-practices', {}).get('score', 0) * 100)))
print('  SEO:          ' + str(int(cats.get('seo', {}).get('score', 0) * 100)))
for k in ['largest-contentful-paint', 'cumulative-layout-shift', 'total-blocking-time', 'interactive']:
    if k in audits:
        print(f'  {k}: {audits[k].get(\"displayValue\", str(audits[k].get(\"numericValue\", \"N/A\")))}')
"
}

echo "══════════════════════════════════════════════════════════"
echo "  Lighthouse Full Audit — $(date)"
echo "══════════════════════════════════════════════════════════"
echo ""

# ── 1. Static Website (serve dist/) — "Before" state ──
echo "═══ 1. STATIC WEBSITE (Before) ═══"
run_lighthouse "$BASE_URL_STATIC/" "pw-homepage" "$BEFORE_DIR"
run_lighthouse "$BASE_URL_STATIC/application.html" "pw-enquiry" "$BEFORE_DIR"

# ── 2. Public Website (Next.js) — "After" state ──
echo "═══ 2. PUBLIC WEBSITE (After) ═══"
run_lighthouse "$BASE_URL_PW/" "pw-homepage" "$AFTER_DIR"

# ── 3. Backoffice — "After" state ──
echo "═══ 3. BACKOFFICE (After) ═══"
run_lighthouse "$BASE_URL_BO/incidents" "bo-incidents" "$AFTER_DIR"
run_lighthouse "$BASE_URL_BO/incidents/list" "bo-incident-list" "$AFTER_DIR"
run_lighthouse "$BASE_URL_BO/incidents/register" "bo-register" "$AFTER_DIR"
run_lighthouse "$BASE_URL_BO/incidents/summary" "bo-summary" "$AFTER_DIR"
run_lighthouse "$BASE_URL_BO/talent-pipeline-tracker" "bo-talent" "$AFTER_DIR"

echo ""
echo "══════════════════════════════════════════════════════════"
echo "  RESULTS SUMMARY"
echo "══════════════════════════════════════════════════════════"
echo ""

echo "--- BEFORE: Static Website ---"
for f in "$BEFORE_DIR"/*.json; do
  [ -f "$f" ] || continue
  name=$(basename "$f" .json)
  echo "  [$name]"
  extract_scores "$f"
  echo ""
done

echo "--- AFTER: Next.js Apps ---"
for f in "$AFTER_DIR"/*.json; do
  [ -f "$f" ] || continue
  name=$(basename "$f" .json)
  echo "  [$name]"
  extract_scores "$f"
  echo ""
done

echo "══════════════════════════════════════════════════════════"
echo "  All audits complete!"
echo "  Reports saved to:"
echo "    Before: $BEFORE_DIR/"
echo "    After:  $AFTER_DIR/"
echo "══════════════════════════════════════════════════════════"
